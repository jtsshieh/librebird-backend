import { Module } from '@nestjs/common';
import { BotService } from './bot.service';
import { Events } from './events';

@Module({
	providers: [BotService, ...Events.register()],
	exports: [BotService],
})
export class BotModule { }
