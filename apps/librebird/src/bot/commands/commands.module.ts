import { forwardRef, Module, Type } from '@nestjs/common';
import importAll from 'import-all.macro';
import { PrismaModule } from '../../prisma/prisma.module';
import { BotModule } from '../bot.module';

const commands = Object.values(importAll.sync<Record<string, Type>>('./*.command.ts')).map((mod) => Object.values(mod)[0]);

@Module({
	imports: [forwardRef(() => PrismaModule), forwardRef(() => BotModule)],
	providers: commands,
})
export class CommandsModule { }
