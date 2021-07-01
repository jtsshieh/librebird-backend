import { Module } from '@nestjs/common';
import { LoggingController } from './logging.controller';
import { PrismaModule } from '@librebird/prisma';
import { BotModule } from '../bot/bot.module';

@Module({
	imports: [PrismaModule, BotModule],
	controllers: [LoggingController],
})
export class LoggingModule { }
