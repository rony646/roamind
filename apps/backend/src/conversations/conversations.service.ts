import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { StreamEvent } from '@roamind/shared';
import { and, asc, eq } from 'drizzle-orm';
import type { Env } from '../config/env.js';
import { DatabaseService } from '../database/database.service.js';
import { conversations } from '../database/schema/conversations.js';
import { messages } from '../database/schema/messages.js';
import { LLM_PROVIDER, type LLMMessage, type LLMProvider } from '../llm/llm-provider.js';
import {
  ASSISTANT_FAILED_MESSAGE,
  CONVERSATION_INSERT_FAILED_MESSAGE,
  CONVERSATION_NOT_FOUND_MESSAGE,
  MESSAGE_INSERT_FAILED_MESSAGE,
  MESSAGE_ROLE_ASSISTANT,
  MESSAGE_ROLE_SYSTEM,
  MESSAGE_ROLE_USER,
  UNEXPECTED_MESSAGE_ROLE_MESSAGE,
} from './conversations.constants.js';

type StoredMessage = {
  role: string;
  content: string;
};

@Injectable()
export class ConversationsService {
  constructor(
    private readonly database: DatabaseService,
    private readonly config: ConfigService<Env, true>,
    @Inject(LLM_PROVIDER) private readonly llm: LLMProvider,
  ) {}

  async *create(userId: string, content: string, signal: AbortSignal): AsyncIterable<StreamEvent> {
    const model = this.model();
    const conversation = await this.insertConversation(userId, model);
    const userMessage: LLMMessage = { role: MESSAGE_ROLE_USER, content };
    await this.insertMessage(conversation.id, userMessage, null);

    yield* this.streamReply(conversation.id, [userMessage], model, signal);
  }

  async *send(
    userId: string,
    conversationId: string,
    content: string,
    signal: AbortSignal,
  ): AsyncIterable<StreamEvent> {
    await this.findOwnedConversation(userId, conversationId);
    const model = this.model();
    const userMessage: LLMMessage = { role: MESSAGE_ROLE_USER, content };
    await this.insertMessage(conversationId, userMessage, null);
    const history = await this.listMessages(conversationId);

    yield* this.streamReply(conversationId, history, model, signal);
  }

  private model(): string {
    return this.config.get('OPEN_UNCENSORED_MODEL', { infer: true });
  }

  private async findOwnedConversation(userId: string, conversationId: string): Promise<void> {
    const [conversation] = await this.database.client
      .select({ id: conversations.id })
      .from(conversations)
      .where(and(eq(conversations.id, conversationId), eq(conversations.userId, userId)))
      .limit(1);

    if (!conversation) {
      throw new NotFoundException(CONVERSATION_NOT_FOUND_MESSAGE);
    }
  }

  private async insertConversation(userId: string, model: string): Promise<{ id: string }> {
    const [conversation] = await this.database.client
      .insert(conversations)
      .values({
        userId,
        title: null,
        model,
        systemPrompt: null,
      })
      .returning({ id: conversations.id });

    if (!conversation) {
      throw new Error(CONVERSATION_INSERT_FAILED_MESSAGE);
    }

    return conversation;
  }

  private async insertMessage(
    conversationId: string,
    message: LLMMessage,
    model: string | null,
  ): Promise<{ id: string }> {
    const [saved] = await this.database.client
      .insert(messages)
      .values({
        conversationId,
        role: message.role,
        content: message.content,
        model,
        tokens: null,
      })
      .returning({ id: messages.id });

    if (!saved) {
      throw new Error(MESSAGE_INSERT_FAILED_MESSAGE);
    }

    return saved;
  }

  private async listMessages(conversationId: string): Promise<LLMMessage[]> {
    const rows = await this.database.client
      .select({ role: messages.role, content: messages.content })
      .from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(asc(messages.createdAt));

    return rows.map((row) => toLlmMessage(row));
  }

  private async touchConversation(conversationId: string): Promise<void> {
    await this.database.client
      .update(conversations)
      .set({ updatedAt: new Date() })
      .where(eq(conversations.id, conversationId));
  }

  private async *streamReply(
    conversationId: string,
    history: LLMMessage[],
    model: string,
    signal: AbortSignal,
  ): AsyncIterable<StreamEvent> {
    const parts: string[] = [];

    try {
      for await (const chunk of this.llm.stream(history, signal)) {
        parts.push(chunk);
        yield { type: 'token', content: chunk };
      }
    } catch {
      if (signal.aborted) {
        return;
      }
      yield { type: 'error', message: ASSISTANT_FAILED_MESSAGE };
      return;
    }

    if (signal.aborted) {
      return;
    }

    const assistant = await this.insertMessage(
      conversationId,
      { role: MESSAGE_ROLE_ASSISTANT, content: parts.join('') },
      model,
    );
    await this.touchConversation(conversationId);
    yield { type: 'done', conversationId, messageId: assistant.id };
  }
}

function toLlmMessage(row: StoredMessage): LLMMessage {
  if (
    row.role !== MESSAGE_ROLE_USER &&
    row.role !== MESSAGE_ROLE_ASSISTANT &&
    row.role !== MESSAGE_ROLE_SYSTEM
  ) {
    throw new Error(UNEXPECTED_MESSAGE_ROLE_MESSAGE);
  }

  return { role: row.role, content: row.content };
}
