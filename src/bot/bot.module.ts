import { Module, Type } from '@nestjs/common';
import { BotService } from './bot.service';
import importAll from 'import-all.macro';

const events = Object.values(importAll.sync('./events/*.event.ts')).map((mod: {default: Type}) => mod.default);

@Module({
	providers: [BotService, ...events],
	exports: [BotService],
})
export class BotModule { }
