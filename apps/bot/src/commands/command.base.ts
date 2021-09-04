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

import { Account, Permission, Security } from '@prisma/client';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { Message } from 'discord.js';
import { BotService } from '../bot/bot.service';

@Injectable()
export abstract class Command implements OnModuleInit {
	name: string;

	aliases?: string[];

	description: string;

	privilege?: Privilege;

	enabled: boolean;

	subcommands?: Command[];

	constructor(public readonly client: BotService) { }

	static validatePrivileges(account: Account & { security: Security | null } | null, privilege: Privilege) {
		if (!account || !account.security?.suspended) return false;

		switch (privilege) {
			case Privilege.Administrator:
				return account.permissions.includes(AccountPermission.Administrator);

			case Privilege.Moderator:
				return account.permissions.some((permission) => Object.keys(Permission).includes(permission));

			default:
				return true;
		}
	}

	onModuleInit() {
		this.client.commands.set(this.name, this);
		if (this.aliases?.length) for (const alias of this.aliases) this.client.commands.set(alias, this);

		this.client.logger.debug(`Loaded ${this.name} command`);
	}

	abstract execute(message: Message, args?: string[]): unknown;
}

export enum Privilege {
	User,
	Moderator,
	Administrator,
}
