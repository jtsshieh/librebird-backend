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

import { Injectable, OnModuleInit } from '@nestjs/common';
import { ClientEvents } from 'discord.js';
import { BotService } from '../bot/bot.service';

@Injectable()
export abstract class Event<T extends keyof ClientEvents> implements OnModuleInit {
	protected listener: 'on' | 'once';

	protected signal: T;

	constructor(public readonly client: BotService) { }

	onModuleInit() {
		this.client[this.listener](this.signal, (...args) => {
			this.execute(...args);
		});

		this.client.events.set(this.signal, this);
		this.client.logger.debug(`Event ${this.signal} bound`);

		this.client.off(this.signal, () => {
			this.client.events.delete(this.signal);
			this.client.logger.debug(`Event ${this.signal} unbound`);
		});
	}

	abstract execute(...args: ClientEvents[T]): unknown;
}
