import { Module } from '@nestjs/common';
import { BotService } from './bot.service';
import { BotConfig } from './bot.config';

@Module({
	providers: [BotService, BotConfig],
	exports: [BotService, BotConfig],
})
export class BotModule { }
