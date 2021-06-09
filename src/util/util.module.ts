import { forwardRef, Module } from '@nestjs/common';
import { BotModule } from '../bot/bot.module';
import { UtilService } from './util.service';

@Module({
	imports: [forwardRef(() => BotModule)],
	providers: [UtilService],
	exports: [UtilService],
})
export class UtilModule { }
