import { Module } from '@nestjs/common';
import { BotModule } from 'src/bot/bot.module';
import { PrismaModule } from 'src/prisma/prisma.module';
import { MembersInterval } from './members.interval';

@Module({
	imports: [PrismaModule, BotModule],
	providers: [MembersInterval],
})
export class MembersModule { }
