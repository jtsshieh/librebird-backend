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

import { Channel } from 'discord.js';
import { BotService } from './bot.service';

enum SendMethod {
	Reply,
	Err,
}

export class BotUtil {
	constructor(private readonly client: BotService) { }

	reply(content: string, channel: Channel) {
		return this.send(content, channel, SendMethod.Reply);
	}

	err(content: string, channel: Channel) {
		return this.send(content, channel, SendMethod.Err);
	}

	private send(content: string, channel: Channel, method: SendMethod) {
		if (!channel.isText()) throw new TypeError('You can only send responses to text channels.');

		let emoji: string;
		switch (method) {
			case SendMethod.Reply:
				emoji = this.client.settings.emoji.tick;
				break;

			case SendMethod.Err:
				emoji = this.client.settings.emoji.cross;
				break;
		}
		const maxLength = 1999 - emoji.length;
		if (content.length > maxLength) throw new RangeError(`Your content cannot exceed ${maxLength} characters in length.`);

		return channel.send(`${emoji} ${content}`);
	}
}
