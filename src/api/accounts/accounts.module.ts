import { Module } from '@nestjs/common';
import { BotService } from 'src/bot/bot.service';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({ providers: [PrismaService, BotService] })
export class AccountsModule { }
