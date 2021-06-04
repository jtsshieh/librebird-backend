import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import cookieParser from 'cookie-parser';
import { NestExpressApplication } from '@nestjs/platform-express';
import Pluris from 'pluris';
import Eris from 'eris';
import { HttpException, HttpStatus, ValidationPipe } from '@nestjs/common';
import { HttpExceptionFilter } from './exceptions/exception.filter';

(async () => {
	await import('./exceptions/process.exceptions');
	Pluris(Eris);

	const app = await NestFactory.create<NestExpressApplication>(AppModule);

	app.set('trust proxy', 'loopback');
	app.enableCors();
	app.use(cookieParser());
	app.useGlobalFilters(new HttpExceptionFilter());
	app.useGlobalPipes(new ValidationPipe({
		whitelist: true,
		transform: true,
		exceptionFactory: (errors) => {
			const constraints: string[] = [];
			for (const error of errors) {
				for (const constraintKey in error.constraints) {
					const constraint = error.constraints[constraintKey];
					constraints.push(constraint);
				}
			}

			return new HttpException({
				message: 'Please verify the validity of your request payload.',
				errors: constraints,
			}, HttpStatus.BAD_REQUEST);
		},
	}));

	await app.listen(3000);
	process.title = 'librebird';
})();
