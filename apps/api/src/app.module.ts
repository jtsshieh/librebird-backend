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

import { Module } from '@nestjs/common';
import { Intervals } from './intervals/intervals.module';
import { BullModule } from '@nestjs/bull';
import { AssemblyModule, BullConfigService } from '@librebird/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { HttpThrottlerGuard } from './api/http-throttler.guard';
import { ApiModule } from './api/api.module';

@Module({
	imports: [
		AssemblyModule,
		BullModule.forRootAsync({ useClass: BullConfigService }),
		ThrottlerModule.forRoot({
			ttl: 60,
			limit: 15,
		}),
		ApiModule,
		Intervals,
	],
	providers: [
		{
			provide: APP_GUARD,
			useClass: HttpThrottlerGuard,
		},
	],
})
export class AppModule { }
