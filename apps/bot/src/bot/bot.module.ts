import { Module } from '@nestjs/common';
import { BotService } from './bot.service';
import { PrismaModule } from '@librebird/prisma';
import { BotController } from './bot.controller';

@Module({
	controllers: [BotController],
	imports: [PrismaModule],
	providers: [BotService],
	exports: [BotService],
})
export class BotModule { }
