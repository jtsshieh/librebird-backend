import { Module, Type } from '@nestjs/common';
import importAll from 'import-all.macro';
import { BotModule } from '../bot/bot.module';
import { PrismaModule } from '@librebird/prisma';

const events = Object.values(importAll.sync<Record<string, Type>>('./*.event.ts')).map((mod) => Object.values(mod)[0]);

@Module({
	imports: [PrismaModule, BotModule],
	providers: events,
})
export class EventsModule { }
