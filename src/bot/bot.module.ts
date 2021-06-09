import { forwardRef, Module } from '@nestjs/common';
import { UtilModule } from 'src/util/util.module';
import { BotService } from './bot.service';
import { CommandsModule } from './commands/commands.module';
import { EventsModule } from './events/events.module';

@Module({
	imports: [forwardRef(() => EventsModule), forwardRef(() => CommandsModule), UtilModule],
	providers: [BotService],
	exports: [BotService],
})
export class BotModule { }
