import { Module } from '@nestjs/common';
import { BotService } from './bot.service';
import { BotConfig } from './bot.config';

@Module({
	providers: [BotConfig, BotService],
	exports: [BotConfig, BotService],
})
export class BotModule { }
