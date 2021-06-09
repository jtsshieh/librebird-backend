import { forwardRef, Inject } from '@nestjs/common';
import { Message } from 'discord.js';
import { PrismaService } from 'src/prisma/prisma.service';
import { UtilService } from 'src/util/util.service';
import { BotService } from '../bot.service';
import { Command } from '../commands/command.base';
import { Event } from './event.base';

export class MessageEvent extends Event<'message'> {
	constructor(readonly client: BotService, private readonly db: PrismaService, @Inject(forwardRef(() => UtilService)) public readonly util: UtilService) {
		super(client);

		this.listener = 'on';
		this.signal = 'message';
	}

	async execute(message: Message) {
		if (message.channel.type !== 'text') return;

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

		try {
			await command.execute(message, args);
		} catch (error) {
			this.util.handleError(error);
		}
	}
}
