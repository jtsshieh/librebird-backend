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

import { ConfigService } from '@nestjs/config';
import { BotService } from './bot.service';
import { Guild, Role, TextChannel } from 'discord.js';
import { Channels, Emoji, Roles } from '@librebird/config';

export class BotSettings {
	guild: Guild;

	readonly channels = {} as Record<keyof Channels, TextChannel>;

	readonly roles = {} as Record<keyof Roles, Role>;

	readonly token: string;

	readonly prefix: string;

	readonly emoji = {} as Record<keyof Emoji, string>;

	constructor(private readonly bot: BotService, private readonly config: ConfigService) {
		this.token = config.get('bot.token') as string;
		this.prefix = config.get('bot.prefix') as string;
		for (const emoji in config.get('bot.emoji')) this.emoji[emoji as keyof Emoji] = config.get('bot.emoji')[emoji];
	}

	async initialize() {
		const guildId = this.config.get('bot.guild') as string;

		this.guild = await this.bot.guilds.fetch(guildId);
		if (!this.guild) throw new Error(`Unable to resolve your bots' guild using the specified ID (${guildId}).`);

		const me = await this.guild.members.fetch(this.bot.user?.id as string);

		const channels = this.config.get('bot.channels');
		for (const [channelName, channelId] of Object.entries(channels) as [keyof Channels, string][]) {
			const channel = this.guild.channels.resolve(channelId);
			if (!channel) throw new Error(`Unable to find your bot's ${channelName} channel using the specified ID (${channelId}).`);
			if (channel.type !== 'text') throw new Error(`Your bot's ${channelName} channel was not a text channel.`);

			this.channels[channelName] = channel as TextChannel;
		}

		const roles = this.config.get('bot.roles');
		for (const [roleName, roleId] of Object.entries(roles) as [keyof Roles, string][]) {
			const role = await this.guild.roles.fetch(roleId);

			if (!role) throw new Error(`Unable to find your bot's ${roleName} role using the specified ID (${roleId}).`);
			if (role.comparePositionTo(me.roles.highest) >= 0) throw new Error(`Your bot's ${roleName} role is higher or equal than the bots' highest role.`);

			this.roles[roleName] = role;
		}
	}
}
