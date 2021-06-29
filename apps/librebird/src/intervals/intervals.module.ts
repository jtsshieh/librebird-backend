import { Module } from '@nestjs/common';
import { InfractionsModule } from '../api/infractions/infractions.module';
import { ExpireInterval } from './expire.interval';
import { MembersInterval } from './members.interval';
import { PrismaModule } from '@librebird/prisma';
import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({
	imports: [
		PrismaModule,
		InfractionsModule,
		ClientsModule.register([{ name: 'BOT_SERVICE', transport: Transport.TCP }]),
	],
	providers: [MembersInterval, ExpireInterval],
})
export class Intervals { }
