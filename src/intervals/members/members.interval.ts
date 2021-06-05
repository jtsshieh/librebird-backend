import { Injectable } from '@nestjs/common';
import ms from 'ms';
import { Interval } from 'src/intervals/interval';
import { BotService } from 'src/bot/bot.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { BotConfig } from '../../bot/bot.config';

@Injectable()
export class MembersInterval extends Interval {
	constructor(private readonly db: PrismaService, private readonly bot: BotService, private readonly botConfig: BotConfig) {
		super('members', ms('5m'));
	}

	async execute() {
		const accountHolders = await this.db.account.findMany({ where: { active: true, username: { not: 'SYSTEM' } } });

		const guild = await this.bot.guilds.resolve(this.botConfig.guild);
		const role = await guild.roles.fetch(this.botConfig.roles.user);
		if (!role) throw new Error('Unable to find users role.');
		await guild.members.fetch();

		for (const accountHolder of accountHolders) {
			const member = await guild.members.fetch(accountHolder.discordId);

			if (!member.roles.cache.has(role.id)) member.roles.add(role.id, 'Member is a registered Librebird account holder.');
		}

		const members = guild.members.cache.filter((member) => member.roles.cache.has(role.id));
		for (const [, member] of members) if (!accountHolders.find((accountHolder) => accountHolder.discordId === member.id)) member.roles.remove(role.id, 'Member is not an active Librebird account holder.');
	}
}
