import { forwardRef, Module, Type } from '@nestjs/common';
import importAll from 'import-all.macro';
import { BotModule } from '../bot.module';
import { PrismaModule } from '@librebird/prisma';

const commands = Object.values(importAll.sync<Record<string, Type>>('./*.command.ts')).map((mod) => Object.values(mod)[0]);

@Module({
	imports: [PrismaModule, forwardRef(() => BotModule)],
	providers: commands,
})
export class CommandsModule { }
