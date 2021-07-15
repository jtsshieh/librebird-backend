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

import { Controller } from '@nestjs/common';
import { BotService } from './bot.service';
import { EventPattern, MessagePattern } from '@nestjs/microservices';
import { PrismaService } from '@librebird/prisma';

@Controller()
export class BotController {
	constructor(private readonly bot: BotService, private readonly db: PrismaService) { }

	@MessagePattern({ route: 'user', action: 'fetch' })
	async fetchUser(id: string) {
		const user = await this.bot.users.fetch(id);

		return {
			username: user.username,
			discriminator: user.discriminator,
			id: user.id,
			avatarUrl: user.avatarURL({ size: 4096, dynamic: true }),
		};
	}

	@EventPattern({ route: 'roles', action: 'check' })
	async checkRoles() {
		const accountHolders = await this.db.account.findMany({
			where: {
				username: { not: 'SYSTEM' },
				security: { suspended: false },
			},
			include: { security: true },
		});

		const { guild } = this.bot.settings;
		const role = this.bot.settings.roles.user;

		await guild.members.fetch();

		for (const accountHolder of accountHolders) {
			const member = await guild.members.fetch(accountHolder.discordId);

			if (!member.roles.cache.has(role.id)) member.roles.add(role.id, 'Member is a registered Librebird account holder.');
		}

		const members = guild.members.cache.filter((member) => member.roles.cache.has(role.id));
		for (const [, member] of members) if (!accountHolders.find((accountHolder) => accountHolder.discordId === member.id)) member.roles.remove(role.id, 'Member is not an active Librebird account holder.');
	}
}
