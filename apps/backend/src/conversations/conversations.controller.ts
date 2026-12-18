import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Post,
  Res,
} from '@nestjs/common';
import {
  conversationPromptBodySchema,
  messageBodySchema,
  type ConversationDetail,
  type ConversationListItem,
  type CurrentUser,
  type MessageBody,
} from '@roamind/shared';
import type { Response } from 'express';
import { z } from 'zod';
import { CurrentUserParam } from '../auth/current-user.decorator.js';
import { ZodValidationPipe } from '../auth/zod-validation.pipe.js';
import { CONVERSATION_NOT_FOUND_MESSAGE } from './conversations.constants.js';
import { ConversationsService } from './conversations.service.js';
import { requestSignal, writeEvents } from './conversations.sse.js';

type ConversationPromptUpdate = z.output<typeof conversationPromptBodySchema>;

@Controller('conversations')
export class ConversationsController {
  constructor(private readonly conversations: ConversationsService) {}

  @Get()
  list(@CurrentUserParam() user: CurrentUser): Promise<ConversationListItem[]> {
    return this.conversations.list(user.id);
  }

  @Get(':id')
  open(
    @CurrentUserParam() user: CurrentUser,
    @Param('id') conversationId: string,
  ): Promise<ConversationDetail> {
    return this.conversations.open(user.id, parseConversationId(conversationId));
  }

  @Patch(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  updatePrompt(
    @CurrentUserParam() user: CurrentUser,
    @Param('id') conversationId: string,
    @Body(new ZodValidationPipe(conversationPromptBodySchema)) body: ConversationPromptUpdate,
  ): Promise<void> {
    return this.conversations.updatePrompt(
      user.id,
      parseConversationId(conversationId),
      body.systemPrompt,
    );
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @CurrentUserParam() user: CurrentUser,
    @Param('id') conversationId: string,
  ): Promise<void> {
    return this.conversations.remove(user.id, parseConversationId(conversationId));
  }

  @Post('/create')
  async create(
    @CurrentUserParam() user: CurrentUser,
    @Body(new ZodValidationPipe(messageBodySchema)) body: MessageBody,
    @Res() response: Response,
  ): Promise<void> {
    await writeEvents(
      response,
      this.conversations.create(user.id, body.content, requestSignal(response)),
    );
  }

  @Post(':id/messages')
  async send(
    @CurrentUserParam() user: CurrentUser,
    @Param('id') conversationId: string,
    @Body(new ZodValidationPipe(messageBodySchema)) body: MessageBody,
    @Res() response: Response,
  ): Promise<void> {
    await writeEvents(
      response,
      this.conversations.send(
        user.id,
        parseConversationId(conversationId),
        body.content,
        requestSignal(response),
      ),
    );
  }

  @Post(':id/regenerate')
  async regenerate(
    @CurrentUserParam() user: CurrentUser,
    @Param('id') conversationId: string,
    @Res() response: Response,
  ): Promise<void> {
    await writeEvents(
      response,
      this.conversations.regenerate(
        user.id,
        parseConversationId(conversationId),
        requestSignal(response),
      ),
    );
  }
}

function parseConversationId(conversationId: string): string {
  const result = z.uuid().safeParse(conversationId);
  if (!result.success) {
    throw new NotFoundException(CONVERSATION_NOT_FOUND_MESSAGE);
  }
  return result.data;
}
