import { forwardRef, Module } from '@nestjs/common';
import { BotService } from './bot.service';
import { EventModule } from './events/event.module';

@Module({
	imports: [forwardRef(() => EventModule)],
	providers: [BotService],
	exports: [BotService],
})
export class BotModule { }
