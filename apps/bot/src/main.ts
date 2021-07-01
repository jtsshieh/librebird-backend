import { NestFactory } from '@nestjs/core';
import { BotModule } from './bot.module';
import { Transport } from '@nestjs/microservices';
import { Logger } from '@nestjs/common';
import { registerUncaughtExceptionHandler } from '@librebird/util';

async function bootstrap() {
	await registerUncaughtExceptionHandler();

	const app = await NestFactory.createMicroservice(BotModule, { transport: Transport.TCP });
	const logger = new Logger('Boostrap');

	app.listen(() => logger.log('Bot microservice has started'));
}
bootstrap();
