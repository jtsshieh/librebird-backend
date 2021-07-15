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

import { Message, MessageEmbed } from 'discord.js';
import { BotService } from '../bot/bot.service';
import { Command } from './command.base';
import { PrismaService } from '@librebird/prisma';
import { Injectable } from '@nestjs/common';

interface Ping {
	api: number[];
	ws: number;
	db: number[];
}

@Injectable()
export class PingCommand extends Command {
	constructor(client: BotService, private readonly db: PrismaService) {
		super(client);

		this.name = 'ping';
		this.aliases = ['echo'];
		this.description = 'Retrieves the latency between our servers and Discord.';
		this.enabled = true;
	}

	async execute(message: Message) {
		const latencies: Ping = {
			api: [],
			ws: this.client.ws.ping,
			db: [],
		};

		const embed = new MessageEmbed()
			.setTitle('Latency')
			.setDescription('Finding the latencies between our servers and the Discord gateway, API, and our database.')
			.setTimestamp()
			.addField('Websocket', `${latencies.ws} ms`, true);

		latencies.api.push(Date.now());
		const response = await message.channel.send(embed);
		latencies.api.push(Date.now());
		const [apiEchoRequest, apiEchoReply] = latencies.api;
		const apiEchoLatency = apiEchoReply - apiEchoRequest;
		embed.addField('API', `${apiEchoLatency} ms`, true);

		latencies.db.push(Date.now());
		await this.db.$executeRaw('SELECT 1;');
		latencies.db.push(Date.now());
		const [dbEchoRequest, dbEchoReply] = latencies.db;
		const dbEchoLatency = dbEchoReply - dbEchoRequest;
		embed.addField('Database', `${dbEchoLatency} ms`, true);

		const averageLatency = (apiEchoLatency + dbEchoLatency + latencies.ws) / Object.keys(latencies).length;
		embed.addField('Average Latency', `${averageLatency} ms`);
		embed.description = null;

		let color = 0x58ce8b;
		if (averageLatency > 350) color = 0xff2956;
		else if (averageLatency > 200) color = 0xffce00;

		embed.setColor(color);
		embed.setDescription('An overview of Librebird\'s latencies and response times to different services.');

		response.edit(embed);
	}
}
