import { Module } from '@nestjs/common';
import { BotService } from 'src/bot/bot.service';
import { PrismaService } from './prisma.service';

@Module({
	providers: [PrismaService],
	exports: [PrismaService],
	imports: [BotService],
})
export class PrismaModule { }
