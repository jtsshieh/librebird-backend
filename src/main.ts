import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './exceptions/exception.filter';
import cookieParser from 'cookie-parser';
import { NestExpressApplication } from '@nestjs/platform-express';
import Pluris from 'pluris';
import Eris from 'eris';
import { BadRequestException, ValidationPipe } from '@nestjs/common';

(async () => {
	Pluris(Eris);

	const app = await NestFactory.create<NestExpressApplication>(AppModule);

	app.use(cookieParser());
	app.useGlobalPipes(new ValidationPipe({
		exceptionFactory: (errors) => new BadRequestException({
			message: 'Please verify that your request payload is valid.',
			errors,
		}),
	}));
	app.useGlobalFilters(new HttpExceptionFilter());

	await app.listen(3000);
	process.title = 'librebird';
})();
