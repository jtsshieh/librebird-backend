import { Module } from '@nestjs/common';
import { BotService } from 'src/bot/bot.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { AccountsService } from './accounts.service';

@Module({
  providers: [PrismaService, BotService],
  exports: [AccountsService],
})
export class AccountsModule { }
