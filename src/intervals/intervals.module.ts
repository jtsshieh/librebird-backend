import { Module } from '@nestjs/common';
import { InfractionsModule } from '../api/infractions/infractions.module';
import { BotModule } from '../bot/bot.module';
import { PrismaModule } from '../prisma/prisma.module';
import { ExpireInterval } from './expire.interval';
import { MembersInterval } from './members.interval';

@Module({
	imports: [PrismaModule, BotModule, InfractionsModule],
	providers: [MembersInterval, ExpireInterval],
})
export class IntervalsModule { }
