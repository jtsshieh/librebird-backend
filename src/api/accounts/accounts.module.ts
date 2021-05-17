import { Module } from '@nestjs/common';
import { AccountsService } from './accounts.service';
import { PrismaModule } from '../../prisma/prisma.module';
import { BotModule } from '../../bot/bot.module';

@Module({
  imports: [PrismaModule, BotModule],
  providers: [AccountsService],
  exports: [AccountsService],
})
export class AccountsModule { }
