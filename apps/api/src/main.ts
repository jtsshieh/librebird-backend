/* This file is a part of Librebird.
 *
 * Copyright (C) 2021 Rahul Kissoon <weeb_hiroyuki@outlook.com>, Justin Shieh <jtsshieh@outlook.com>
 *
 * Librebird is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * Librebird is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS for a particular purpose.  See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * with Librebird.  If not, see <https://www.gnu.org/licenses/>.
 */

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import cookieParser from 'cookie-parser';
import { NestExpressApplication } from '@nestjs/platform-express';
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { HttpExceptionFilter } from './exceptions/exception.filter';
import helmet from 'helmet';
import { Util } from '@librebird/util';

async function bootstrap() {
	await Util.handleUncaughtExceptions();

	const app = await NestFactory.create<NestExpressApplication>(AppModule);

	app.set('trust proxy', 'loopback');
	app.enableCors();
	app.use(helmet({
		contentSecurityPolicy: false,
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
