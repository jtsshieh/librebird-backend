import { forwardRef, Inject } from '@nestjs/common';
import { Message, MessageEmbed } from 'discord.js';
import { PrismaService } from '../../prisma/prisma.service';
import { BotService } from '../bot.service';
import { Command } from './command.base';

export class PingCommand extends Command {
	constructor(readonly client: BotService, @Inject(forwardRef(() => PrismaService)) private readonly db: PrismaService) {
		super(client);

		this.name = 'ping';
		this.description = 'Retrieves the latency between our servers and Discord.';
		this.enabled = true;
	}

	async execute(message: Message) {
		const latencies: {api: number[]; ws: number; db: number[]} = {
			api: [],
			ws: this.client.ws.ping,
			db: [],
		};

		const pingEmbed = new MessageEmbed()
			.setTitle('Latency')
			.setDescription('Finding the latencies between our servers and the Discord gateway, API, and our database.')
			.setTimestamp()
			.addField('Websocket', `${latencies.ws} ms`, true);

		latencies.api.push(Date.now());
		const response = await message.channel.send(pingEmbed);
		latencies.api.push(Date.now());
		const [apiEchoRequest, apiEchoReply] = latencies.api;
		const apiEchoLatency = apiEchoReply - apiEchoRequest;
		pingEmbed.addField('API', `${apiEchoLatency} ms`, true);

		latencies.db.push(Date.now());
		await this.db.$executeRaw('SELECT 1;');
		latencies.db.push(Date.now());
		const [dbEchoRequest, dbEchoReply] = latencies.db;
		const dbEchoLatency = dbEchoReply - dbEchoRequest;
		pingEmbed.addField('Database', `${dbEchoLatency} ms`, true);

		const averageLatency = (apiEchoLatency + dbEchoLatency + latencies.ws) / Object.keys(latencies).length;
		pingEmbed.addField('Average Latency', `${averageLatency} ms`);
		pingEmbed.description = null;

		let color = 0x58ce8b;
		if (averageLatency > 350) color = 0xff2956;
		else if (averageLatency > 200) color = 0xffce00;

		pingEmbed.setColor(color);
		pingEmbed.setDescription('An overview of Librebird\'s latencies and response times to different services.');

		response.edit(pingEmbed);
	}
}
