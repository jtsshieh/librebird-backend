import { Module } from '@nestjs/common';
import { InfractionsModule } from '../api/infractions/infractions.module';
import { BotModule } from '../bot/bot.module';
import { ExpireInterval } from './expire.interval';
import { MembersInterval } from './members.interval';
import { PrismaModule } from '@librebird/prisma';

@Module({
	imports: [PrismaModule, BotModule, InfractionsModule],
	providers: [MembersInterval, ExpireInterval],
})
export class Intervals { }
