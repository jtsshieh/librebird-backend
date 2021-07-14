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
