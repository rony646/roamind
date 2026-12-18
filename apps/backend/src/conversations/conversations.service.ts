import { BadRequestException, Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type {
  ConversationDetail,
  ConversationListItem,
  Message,
  StreamEvent,
} from '@roamind/shared';
import { and, asc, desc, eq, isNull } from 'drizzle-orm';
import type { Env } from '../config/env.js';
import { DatabaseService } from '../database/database.service.js';
import { conversations } from '../database/schema/conversations.js';
import { messages } from '../database/schema/messages.js';
import { LLM_PROVIDER, type LLMMessage, type LLMProvider } from '../llm/llm-provider.js';
import { UsersService } from '../users/users.service.js';
import { cleanTitle, titleExchange, titleMessages } from './conversation-title.js';
import {
  ASSISTANT_FAILED_MESSAGE,
  CONVERSATION_INSERT_FAILED_MESSAGE,
  CONVERSATION_NOT_FOUND_MESSAGE,
  MESSAGE_INSERT_FAILED_MESSAGE,
  MESSAGE_ROLE_ASSISTANT,
  MESSAGE_ROLE_SYSTEM,
  MESSAGE_ROLE_USER,
  NOTHING_TO_REGENERATE_MESSAGE,
  TITLE_FAILED_MESSAGE,
  TITLE_TIMEOUT_MS,
  UNEXPECTED_MESSAGE_ROLE_MESSAGE,
} from './conversations.constants.js';
import { chooseSystemPrompt, withSystemPrompt } from './system-prompt.js';

const conversationColumns = {
  id: conversations.id,
  title: conversations.title,
  model: conversations.model,
  updatedAt: conversations.updatedAt,
};

const ownedConversationColumns = {
  ...conversationColumns,
  systemPrompt: conversations.systemPrompt,
};

const messageColumns = {
  id: messages.id,
  role: messages.role,
  content: messages.content,
  model: messages.model,
  tokens: messages.tokens,
  createdAt: messages.createdAt,
};

type StoredMessage = {
  role: string;
  content: string;
};

type HistoryRow = StoredMessage & {
  id: string;
};

type RegenerationPlan = {
  history: LLMMessage[];
  replacedMessageId: string | null;
};

type ReplyRequest = RegenerationPlan & {
  conversationId: string;
  model: string;
  signal: AbortSignal;
  needsTitle: boolean;
};

type ConversationRow = {
  id: string;
  title: string | null;
  model: string;
  updatedAt: Date | string;
};

type OwnedConversationRow = ConversationRow & {
  systemPrompt: string | null;
};

type MessageRow = {
  id: string;
  role: string;
  content: string;
  model: string | null;
  tokens: number | null;
  createdAt: Date | string;
};

@Injectable()
export class ConversationsService {
  private readonly logger = new Logger(ConversationsService.name);

  constructor(
    private readonly database: DatabaseService,
    private readonly config: ConfigService<Env, true>,
    @Inject(LLM_PROVIDER) private readonly llm: LLMProvider,
    private readonly users: UsersService,
  ) {}

  async list(userId: string): Promise<ConversationListItem[]> {
    const rows = await this.database.client
      .select(conversationColumns)
      .from(conversations)
      .where(eq(conversations.userId, userId))
      .orderBy(desc(conversations.updatedAt));

    return rows.map(toListItem);
  }

  async open(userId: string, conversationId: string): Promise<ConversationDetail> {
    const conversation = await this.findOwnedConversation(userId, conversationId);
    const storedMessages = await this.listStoredMessages(conversationId);

    return {
      ...toListItem(conversation),
      systemPrompt: conversation.systemPrompt,
      messages: storedMessages,
    };
  }

  async updatePrompt(
    userId: string,
    conversationId: string,
    systemPrompt: string | null,
  ): Promise<void> {
    const [updated] = await this.database.client
      .update(conversations)
      .set({ systemPrompt })
      .where(and(eq(conversations.id, conversationId), eq(conversations.userId, userId)))
      .returning({ id: conversations.id });

    if (!updated) {
      throw new NotFoundException(CONVERSATION_NOT_FOUND_MESSAGE);
    }
  }

  async remove(userId: string, conversationId: string): Promise<void> {
    const [deleted] = await this.database.client
      .delete(conversations)
      .where(and(eq(conversations.id, conversationId), eq(conversations.userId, userId)))
      .returning({ id: conversations.id });

    if (!deleted) {
      throw new NotFoundException(CONVERSATION_NOT_FOUND_MESSAGE);
    }
  }

  async *create(userId: string, content: string, signal: AbortSignal): AsyncIterable<StreamEvent> {
    const model = this.model();
    const conversation = await this.insertConversation(userId, model);
    const userMessage: LLMMessage = { role: MESSAGE_ROLE_USER, content };
    await this.insertMessage(conversation.id, userMessage, null);
    yield { type: 'start', conversationId: conversation.id };
    const prompt = await this.systemPrompt(userId, null);

    yield* this.streamReply({
      conversationId: conversation.id,
      history: withSystemPrompt([userMessage], prompt),
      model,
      signal,
      replacedMessageId: null,
      needsTitle: true,
    });
  }

  async *send(
    userId: string,
    conversationId: string,
    content: string,
    signal: AbortSignal,
  ): AsyncIterable<StreamEvent> {
    const conversation = await this.findOwnedConversation(userId, conversationId);
    const model = this.model();
    const userMessage: LLMMessage = { role: MESSAGE_ROLE_USER, content };
    await this.insertMessage(conversationId, userMessage, null);
    const rows = await this.listHistory(conversationId);
    const prompt = await this.systemPrompt(userId, conversation.systemPrompt);

    yield* this.streamReply({
      conversationId,
      history: withSystemPrompt(
        rows.map((row) => toLlmMessage(row)),
        prompt,
      ),
      model,
      signal,
      replacedMessageId: null,
      needsTitle: conversation.title === null,
    });
  }

  async *regenerate(
    userId: string,
    conversationId: string,
    signal: AbortSignal,
  ): AsyncIterable<StreamEvent> {
    const conversation = await this.findOwnedConversation(userId, conversationId);
    const model = this.model();
    const plan = planRegeneration(await this.listHistory(conversationId));
    const prompt = await this.systemPrompt(userId, conversation.systemPrompt);

    yield* this.streamReply({
      ...plan,
      history: withSystemPrompt(plan.history, prompt),
      conversationId,
      model,
      signal,
      needsTitle: conversation.title === null,
    });
  }

  private async systemPrompt(userId: string, conversationPrompt: string | null): Promise<string> {
    return (
      conversationPrompt ?? chooseSystemPrompt(null, await this.users.findAccountPrompt(userId))
    );
  }

  private model(): string {
    return this.config.get('OPEN_UNCENSORED_MODEL', { infer: true });
  }

  private async findOwnedConversation(
    userId: string,
    conversationId: string,
  ): Promise<OwnedConversationRow> {
    const [conversation] = await this.database.client
      .select(ownedConversationColumns)
      .from(conversations)
      .where(and(eq(conversations.id, conversationId), eq(conversations.userId, userId)))
      .limit(1);

    if (!conversation) {
      throw new NotFoundException(CONVERSATION_NOT_FOUND_MESSAGE);
    }

    return conversation;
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

  private listHistory(conversationId: string): Promise<HistoryRow[]> {
    return this.database.client
      .select({ id: messages.id, role: messages.role, content: messages.content })
      .from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(asc(messages.createdAt));
  }

  private async deleteMessage(messageId: string): Promise<void> {
    await this.database.client.delete(messages).where(eq(messages.id, messageId));
  }

  private async listStoredMessages(conversationId: string): Promise<Message[]> {
    const rows = await this.database.client
      .select(messageColumns)
      .from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(asc(messages.createdAt));

    return rows.map((row) => toMessage(row));
  }

  private async touchConversation(conversationId: string): Promise<void> {
    await this.database.client
      .update(conversations)
      .set({ updatedAt: new Date() })
      .where(eq(conversations.id, conversationId));
  }

  private async *streamReply(request: ReplyRequest): AsyncIterable<StreamEvent> {
    const { conversationId, history, model, signal, replacedMessageId } = request;
    const parts: string[] = [];

    try {
      for await (const chunk of this.llm.stream(history, signal)) {
        parts.push(chunk);
        yield { type: 'token', content: chunk };
      }
    } catch {
      if (!signal.aborted) {
        yield { type: 'error', message: ASSISTANT_FAILED_MESSAGE };
        return;
      }
    }

    if (signal.aborted && parts.length === 0) {
      return;
    }

    const reply = parts.join('');
    const assistant = await this.insertMessage(
      conversationId,
      { role: MESSAGE_ROLE_ASSISTANT, content: reply },
      model,
    );
    if (replacedMessageId) {
      await this.deleteMessage(replacedMessageId);
    }
    await this.touchConversation(conversationId);
    if (request.needsTitle) {
      void this.nameConversation(conversationId, history, reply);
    }
    yield { type: 'done', conversationId, messageId: assistant.id };
  }

  private async nameConversation(
    conversationId: string,
    history: LLMMessage[],
    reply: string,
  ): Promise<void> {
    const exchange = titleExchange(history, reply);
    if (!exchange) {
      return;
    }

    try {
      const raw = await this.llm.complete(
        titleMessages(exchange),
        AbortSignal.timeout(TITLE_TIMEOUT_MS),
      );
      const title = cleanTitle(raw);
      if (title) {
        await this.saveTitle(conversationId, title);
      }
    } catch (error) {
      this.logger.warn(`${TITLE_FAILED_MESSAGE}: ${String(error)}`);
    }
  }

  private async saveTitle(conversationId: string, title: string): Promise<void> {
    await this.database.client
      .update(conversations)
      .set({ title })
      .where(and(eq(conversations.id, conversationId), isNull(conversations.title)));
  }
}

function planRegeneration(rows: HistoryRow[]): RegenerationPlan {
  const last = rows.at(-1);

  if (last?.role === MESSAGE_ROLE_ASSISTANT) {
    return {
      history: rows.slice(0, -1).map((row) => toLlmMessage(row)),
      replacedMessageId: last.id,
    };
  }

  if (last?.role === MESSAGE_ROLE_USER) {
    return { history: rows.map((row) => toLlmMessage(row)), replacedMessageId: null };
  }

  throw new BadRequestException(NOTHING_TO_REGENERATE_MESSAGE);
}

function toListItem(row: ConversationRow): ConversationListItem {
  return {
    id: row.id,
    title: row.title,
    model: row.model,
    updatedAt: toTimestamp(row.updatedAt),
  };
}

function toMessage(row: MessageRow): Message {
  return {
    id: row.id,
    role: toMessageRole(row.role),
    content: row.content,
    model: row.model,
    tokens: row.tokens,
    createdAt: toTimestamp(row.createdAt),
  };
}

function toLlmMessage(row: StoredMessage): LLMMessage {
  return { role: toMessageRole(row.role), content: row.content };
}

function toMessageRole(role: string): LLMMessage['role'] {
  if (
    role !== MESSAGE_ROLE_USER &&
    role !== MESSAGE_ROLE_ASSISTANT &&
    role !== MESSAGE_ROLE_SYSTEM
  ) {
    throw new Error(UNEXPECTED_MESSAGE_ROLE_MESSAGE);
  }

  return role;
}

function toTimestamp(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : value;
}
