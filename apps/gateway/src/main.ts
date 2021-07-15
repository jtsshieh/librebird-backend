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
import { Transport } from '@nestjs/microservices';
import { Util } from '@librebird/util';
import { Logger } from '@nestjs/common';

async function bootstrap() {
	await Util.handleUncaughtExceptions();

	const app = await NestFactory.create(AppModule);
	app.connectMicroservice({
		transport: Transport.TCP,
		options: { port: 3002 },
	});
	const logger = new Logger('Bootstrap');

	await app.startAllMicroservices();
	await app.listen(3002);

	logger.log('Gateway is listening');
}
bootstrap();
