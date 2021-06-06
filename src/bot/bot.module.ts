import { Module } from '@nestjs/common';
import { BotService } from './bot.service';
import { BotSettings } from './bot.settings';
import { Events } from './events';

@Module({
	providers: [BotService, BotSettings, ...Events.register()],
	exports: [BotService, BotSettings],
})
export class BotModule { }
