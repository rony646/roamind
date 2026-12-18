import { Body, Controller, Get, NotFoundException, Patch } from '@nestjs/common';
import { accountPromptBodySchema, type Account, type CurrentUser } from '@roamind/shared';
import type { z } from 'zod';
import { CurrentUserParam } from '../auth/current-user.decorator.js';
import { ZodValidationPipe } from '../auth/zod-validation.pipe.js';
import { UsersService } from './users.service.js';

const USER_NOT_FOUND_MESSAGE = 'User not found';

type AccountPromptUpdate = z.output<typeof accountPromptBodySchema>;

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get('me')
  async me(@CurrentUserParam() user: CurrentUser): Promise<Account> {
    return requireAccount(await this.users.findAccount(user.id));
  }

  @Patch('me')
  async updateMe(
    @CurrentUserParam() user: CurrentUser,
    @Body(new ZodValidationPipe(accountPromptBodySchema)) body: AccountPromptUpdate,
  ): Promise<Account> {
    return requireAccount(await this.users.updateAccountPrompt(user.id, body.defaultSystemPrompt));
  }
}

function requireAccount(account: Account | undefined): Account {
  if (!account) {
    throw new NotFoundException(USER_NOT_FOUND_MESSAGE);
  }
  return account;
}
