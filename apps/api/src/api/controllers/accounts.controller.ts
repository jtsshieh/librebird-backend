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

import { Controller, Get, Inject } from '@nestjs/common';
import { Auth } from '../auth/decorators/auth.decorator';
import { User } from '../auth/decorators/user.decorator';
import { Account } from '@prisma/client';
import { ClientProxy } from '@nestjs/microservices';
import { BotToken } from '@librebird/microservices/bot';
import { firstValueFrom } from 'rxjs';

@Controller('accounts')
export class AccountsController {
	constructor(@Inject(BotToken) private readonly bot: ClientProxy) { }

	@Get('self')
	@Auth()
	async self(@User() account: Account) {
		const user = await firstValueFrom(this.bot.send({ route: 'user', action: 'fetch' }, account.discordId));
		return {
			id: account.id,
			createdAt: account.createdAt,
			locked: account.locked,
			username: account.username,
			discord: user,
		};
	}
}
