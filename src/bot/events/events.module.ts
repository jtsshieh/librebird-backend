import { forwardRef, Module } from '@nestjs/common';
import importAll from 'import-all.macro';
import { PrismaModule } from 'src/prisma/prisma.module';
import { UtilModule } from 'src/util/util.module';
import { BotModule } from '../bot.module';

const events = Object.values(importAll.sync('./*.event.ts')).map((mod) => Object.values(mod)[0]);

@Module({
	imports: [PrismaModule, forwardRef(() => BotModule), UtilModule],
	providers: [...events],
})
export class EventsModule { }
