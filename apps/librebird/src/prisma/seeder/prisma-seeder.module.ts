import { forwardRef, Module } from '@nestjs/common';
import { BotModule } from '../../bot/bot.module';
import { PrismaSeederService } from './prisma-seeder.service';
import { PrismaModule } from '../prisma.module';

@Module({
	imports: [forwardRef(() => PrismaModule), forwardRef(() => BotModule)],
	providers: [PrismaSeederService],
})
export class PrismaSeederModule { }
