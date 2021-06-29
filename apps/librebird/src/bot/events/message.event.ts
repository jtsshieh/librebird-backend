import { Message } from 'discord.js';
import { PrismaService } from '../../prisma/prisma.service';
import { BotService } from '../bot.service';
import { Command } from '../commands/command.base';
import { Event } from './event.base';

export class MessageEvent extends Event<'message'> {
	constructor(readonly client: BotService, private readonly db: PrismaService) {
		super(client);

		this.listener = 'on';
		this.signal = 'message';
	}

	async execute(message: Message) {
		if (!message.channel.isText()) return;

		const { prefix } = this.client.settings;
		if (!message.content.startsWith(prefix)) return;

		const args = message.content.slice(prefix.length).split(' ');
		const commandName = args[0]?.toLowerCase();
		const command = this.client.commands.get(commandName);
		if (!command?.enabled) return;
		args.slice(1);

		if (command.privilege) {
			const account = await this.db.account.findFirst({ where: { discordId: message.author.id, active: true } });
			const hasPrivileges = Command.validatePrivileges(account, command.privilege);

			if (!hasPrivileges) return;
		}

		console.log(args);
		command.execute(message, args);
	}
}
