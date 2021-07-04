import { NestFactory } from '@nestjs/core';
import { Transport } from '@nestjs/microservices';
import { Logger } from '@nestjs/common';
import { registerUncaughtExceptionHandler } from '@librebird/util';
import { AppModule } from './app.module';

async function bootstrap() {
	await registerUncaughtExceptionHandler();

	const app = await NestFactory.createMicroservice(AppModule, {
		transport: Transport.TCP,
		options: { port: 3001 },
	});
	const logger = new Logger('Bootstrap');

	app.listen(() => {
		logger.log('Bot microservice has started');
	});
}
bootstrap();
