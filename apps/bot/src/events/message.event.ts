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

import { Message } from 'discord.js';
import { BotService } from '../bot/bot.service';
import { Command } from '../commands/command.base';
import { Event } from './event.base';
import { PrismaService } from '@librebird/prisma';

export class MessageEvent extends Event<'message'> {
	constructor(client: BotService, private readonly db: PrismaService) {
		super(client);

		this.listener = 'on';
		this.signal = 'message';
	}

	async execute(message: Message) {
		if (!message.channel.isText()) return;

		const { prefix } = this.client.settings;
		if (!message.content.startsWith(prefix)) return;

		const args = message.content.slice(prefix.length).split(' ');
		const commandName = args.shift()?.toLowerCase();
		if (!commandName) return;

		const command = this.client.commands.get(commandName);
		if (!command?.enabled) return;

		if (command.privilege) {
			const account = await this.db.account.findUnique({ where: { discordId: message.author.id }, include: { security: true } });
			const hasPrivileges = Command.validatePrivileges(account, command.privilege);

			if (!hasPrivileges) return;
		}

		command.execute(message, args);
	}
}
