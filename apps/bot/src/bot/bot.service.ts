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

import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client, ClientEvents } from 'discord.js';
import { BotSettings } from './bot.settings';
import { BotUtil } from './bot.util';
import { Command } from '../commands/command.base';
import { Event } from '../events/event.base';

@Injectable()
export class BotService extends Client implements OnModuleInit {
	readonly logger = new Logger(BotService.name);

	readonly settings: BotSettings;

	readonly events = new Map<string, Event<keyof ClientEvents>>();

	readonly commands = new Map<string, Command>();

	readonly util = new BotUtil(this);

	constructor(config: ConfigService) {
		super({
			ws: { intents: ['GUILDS', 'GUILD_MEMBERS', 'GUILD_PRESENCES', 'GUILD_MESSAGES'] },
			messageCacheMaxSize: 0,
			http: { version: 8 },
		});

		this.settings = new BotSettings(this, config);
	}

	onModuleInit() {
		return new Promise<void>((res) => {
			this.once('ready', async () => {
				await this.settings.initialize();
				res();
			});

			this.login(this.settings.token);
		});
	}
}
