import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';
import { Util } from '@librebird/util';

async function bootstrap() {
	await Util.handleUncaughtExceptions();

	const app = await NestFactory.createApplicationContext(AppModule);
	const logger = new Logger('Bootstrap');

	await app.init();

	logger.log('Jobs microservice successfully started');
}

bootstrap();
