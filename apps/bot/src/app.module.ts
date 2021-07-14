import { Module } from '@nestjs/common';
import { AssemblyModule } from '@librebird/config';
import { CommandsModule } from './commands/commands.module';
import { EventsModule } from './events/events.module';
import { BotModule } from './bot/bot.module';
import { LoggingModule } from './logging/logging.module';

@Module({
	imports: [
		AssemblyModule,
		BotModule,
		CommandsModule,
		EventsModule,
		LoggingModule,
	],
})
export class AppModule { }
