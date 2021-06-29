import { NestFactory } from '@nestjs/core';
import { BotModule } from './bot.module';
import { Transport } from '@nestjs/microservices';

async function bootstrap() {
	const app = await NestFactory.createMicroservice(BotModule, { transport: Transport.TCP });
	app.listen(() => console.log('Bot microservice is listening'));
}
bootstrap();
