import { forwardRef, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { BotModule } from '../bot/bot.module';
import { PrismaSeederModule } from './seeder/prisma-seeder.module';

@Module({
	imports: [forwardRef(() => BotModule), forwardRef(() => PrismaSeederModule)],
	providers: [PrismaService],
	exports: [PrismaService],
})
export class PrismaModule { }
