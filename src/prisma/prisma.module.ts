import { Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { BotModule } from '../bot/bot.module';

@Module({
	providers: [PrismaService],
	exports: [PrismaService],
	imports: [BotModule],
})
export class PrismaModule { }
