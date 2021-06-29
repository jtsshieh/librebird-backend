import { forwardRef, Inject } from '@nestjs/common';
import { Account } from '@prisma/client';
import { Message, MessageEmbed } from 'discord.js';
import ms from 'ms';
import { PrismaService } from '../../prisma/prisma.service';
import { BotService } from '../bot.service';
import { Command } from './command.base';

export class WhoisCommand extends Command {
	constructor(readonly client: BotService, @Inject(forwardRef(() => PrismaService)) private readonly db: PrismaService) {
		super(client);

		this.name = 'whois';
		this.description = 'Displays general information about a user\'s account.';
		this.enabled = true;
		this.aliases = ['user', 'userinfo', 'account'];
	}

	async execute(message: Message, args: string[]) {
		let account: Account | null;

		if (!args.length) {
			account = await this.db.account.findFirst({ where: { discordId: message.author.id, active: true } });
		} else {
			const query = args[0];
			account = await this.db.account.findFirst({ where: { OR: [{ username: query }, { discordId: query }], active: true } });
		}
		if (!account) return this.client.util.err('Please specify a valid account.', message.channel);

		const embed = new MessageEmbed()
			.setAuthor(message.author.tag, message.author.displayAvatarURL({ dynamic: true }))
			.setDescription(`<@!${account.discordId}>`)
			.setTimestamp()
			.setColor(0x436dcc)
			.addFields([
				{
					name: 'Username',
					value: account.username,
					inline: true,
				},
				{
					name: 'Locked',
					value: account.locked ? 'Yes' : 'No',
					inline: true,
				},
				{
					name: 'Created At',
					value: `${account.createdAt.toUTCString()} (${ms(Date.now() - account.createdAt.getDate(), { long: true })} ago)`,
				},
			]);

		message.channel.send(embed);
	}
}
