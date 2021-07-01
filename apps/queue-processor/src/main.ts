import { NestFactory } from '@nestjs/core';
import { QueuesModule } from './queues.module';
import { Logger } from '@nestjs/common';
import { registerUncaughtExceptionHandler } from '@librebird/util';

async function bootstrap() {
	await registerUncaughtExceptionHandler();

	const app = await NestFactory.createApplicationContext(QueuesModule);
	const logger = new Logger('Boostrap');

	await app.init();

	logger.log('Queue processor service started successfully.');
}
bootstrap();
