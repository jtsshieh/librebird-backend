import { Module } from '@nestjs/common';
import { BotModule } from '../../bot/bot.module';
import { PrismaModule } from '../../prisma/prisma.module';
import { MembersInterval } from './members.interval';

@Module({
	imports: [PrismaModule, BotModule],
	providers: [MembersInterval],
})
export class MembersModule { }
