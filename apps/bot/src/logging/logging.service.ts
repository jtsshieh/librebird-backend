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

import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Message, MessageEmbed } from 'discord.js';
import { BotService } from '../bot/bot.service';

@Injectable()
export class LoggingService {
	readonly hostname: string;

	private readonly logger = new Logger('LoggingService');

	constructor(private readonly bot: BotService, config: ConfigService) {
		this.hostname = config.get('server.hostname') as string;
	}

	async send(userId: string, content: MessageEmbed) {
		const log = await this.log(content);
		const dm = await this.dm(userId, content);
		return { dm, log };
	}

	async dm(userId: string, content: MessageEmbed) {
		const user = await this.bot.users.fetch(userId);
		let message: Message;
		try {
			message = await user.send(content);
		} catch (error) {
			this.logger.error(error);
			return null;
		}
		return message;
	}

	log(content: MessageEmbed) {
		return this.bot.settings.channels.actions.send(content);
	}
}
