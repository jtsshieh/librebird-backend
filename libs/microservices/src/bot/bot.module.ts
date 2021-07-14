import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { BotToken } from './bot.token';

@Module({
	imports: [ClientsModule.register([{ name: BotToken, transport: Transport.TCP, options: { port: 3001 } }])],
	exports: [ClientsModule],
})
export class BotModule { }
