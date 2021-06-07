import { forwardRef, Module } from '@nestjs/common';
import importAll from 'import-all.macro';
import { BotModule } from '../bot.module';

const events = Object.values(importAll.sync('./*.event.ts')).map((mod) => Object.values(mod)[0]);

@Module({ imports: [forwardRef(() => BotModule)], providers: events })
export class EventModule {}
