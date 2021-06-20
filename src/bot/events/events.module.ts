import { forwardRef, Module, Type } from '@nestjs/common';
import importAll from 'import-all.macro';
import { PrismaModule } from '../../prisma/prisma.module';
import { UtilModule } from '../../util/util.module';
import { BotModule } from '../bot.module';

const events = Object.values(importAll.sync<Record<string, Type>>('./*.event.ts')).map((mod) => Object.values(mod)[0]);

@Module({
	imports: [forwardRef(() => PrismaModule), forwardRef(() => BotModule), UtilModule],
	providers: events,
})
export class EventsModule { }
