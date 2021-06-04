import { Module } from '@nestjs/common';
import { BotModule } from '../../bot/bot.module';
import { PrismaSeederService } from './prisma-seeder.service';
import { PrismaModule } from '../prisma.module';

@Module({
	providers: [PrismaSeederService],
	imports: [PrismaModule, BotModule],
})
export class PrismaSeederModule { }
