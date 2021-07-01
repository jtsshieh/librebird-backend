import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import cookieParser from 'cookie-parser';
import { NestExpressApplication } from '@nestjs/platform-express';
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { HttpExceptionFilter } from './exceptions/exception.filter';
import helmet from 'helmet';
import '../../../libs/errors/src/register-uncaught-exception-handler';
import { registerUncaughtExceptionHandler } from '@librebird/errors';

async function bootstrap() {
	await registerUncaughtExceptionHandler();

	const app = await NestFactory.create<NestExpressApplication>(AppModule);

	app.set('trust proxy', 'loopback');
	app.enableCors();
	app.use(helmet({
		contentSecurityPolicy: true,
		hidePoweredBy: true,
		xssFilter: true,
		referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
		noSniff: true,
	}));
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

			return new BadRequestException({
				message: 'Please verify the validity of your request payload.',
				errors: constraints,
			});
		},
	}));

	await app.listen(3000);
	process.title = 'librebird';
}
bootstrap();
