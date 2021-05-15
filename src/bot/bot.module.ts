import { Module } from '@nestjs/common';
import { BotService } from './bot.service';

@Module({ exports: [BotService] })
export class BotModule { }
