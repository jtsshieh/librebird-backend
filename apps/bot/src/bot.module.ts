import { forwardRef, Module } from '@nestjs/common';
import { BotService } from './bot.service';
import { CommandsModule } from './commands/commands.module';
import { EventsModule } from './events/events.module';
import { PrismaModule } from '@librebird/prisma';
import { LibrebirdConfigModule } from '@librebird/config';
import { BotController } from './bot.controller';

@Module({
	imports: [forwardRef(() => EventsModule), forwardRef(() => CommandsModule), PrismaModule, LibrebirdConfigModule],
	providers: [BotService],
	exports: [BotService],
	controllers: [BotController],
})
export class BotModule { }
