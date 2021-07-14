import { Module } from '@nestjs/common';
import { LoggingController } from './logging.controller';
import { PrismaModule } from '@librebird/prisma';
import { BotModule } from '../bot/bot.module';
import { LoggingService } from './logging.service';

@Module({
	imports: [PrismaModule, BotModule],
	controllers: [LoggingController],
	providers: [LoggingService],
})
export class LoggingModule { }
