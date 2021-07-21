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
import { AuthModule } from './auth/auth.module';
import { BotTransport } from '@librebird/services/bot';
import { InfractionsModule } from '../../../libs/feature/infractions/src';
import { AccountsModule } from '../../../libs/feature/accounts/src';
import { DomainsModule } from '../../../libs/feature/domains/src';
import { Util } from '@librebird/util';
import importAll from 'import-all.macro';

@Module({
	imports: [
		AccountsModule,
		AuthModule,
		BotTransport,
		InfractionsModule,
		DomainsModule,
	],
	controllers: Util.getAllExports(importAll.sync('./controllers/*.controller.ts')),
})
export class ApiModule { }
