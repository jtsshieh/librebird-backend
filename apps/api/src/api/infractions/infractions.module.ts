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

import { forwardRef, Module } from '@nestjs/common';
import { InfractionsService } from './infractions.service';
import { InfractionsController } from './infractions.controller';
import { AccountsModule } from '../accounts/accounts.module';
import { PrismaModule } from '@librebird/prisma';
import { BotModule } from '@librebird/microservices';

@Module({
	imports: [
		forwardRef(() => AccountsModule),
		PrismaModule,
		BotModule,
	],
	providers: [InfractionsService],
	controllers: [InfractionsController],
	exports: [InfractionsService],
})
export class InfractionsModule { }
