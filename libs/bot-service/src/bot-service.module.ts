import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { BotService } from './bot-service.token';

@Module({
	imports: [ClientsModule.register([{ name: BotService, transport: Transport.TCP, options: { port: 3001 } }])],
	exports: [ClientsModule],
})
export class BotServiceModule {}
