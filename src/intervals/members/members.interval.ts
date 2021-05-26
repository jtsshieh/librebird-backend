import { Injectable } from '@nestjs/common';
import ms from 'ms';
import { Interval } from 'src/intervals/interval';
import { BotService } from 'src/bot/bot.service';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class MembersInterval extends Interval {
	constructor(private readonly db: PrismaService, private readonly bot: BotService) {
		super('members', ms('5m'));
	}

	async execute() {
		const accountHolders = await this.db.account.findMany({ where: { active: true } });
		const guild = this.bot.guilds.get(this.bot.guild) || await this.bot.getRESTGuild(this.bot.guild);
		const role = guild.roles.get(this.bot.roles.user);
		if (!role) throw new Error('Unable to find users role.');

		for (const accountHolder of accountHolders) {
			const member = guild.members.get(accountHolder.discordId);
			if (!member) continue;

			if (!member.roles.includes(role.id)) member.addRole(role.id, 'Member is a registered Librebird account holder.');
		}

		const members = guild.members.filter((member) => member.roles.includes(role.id));
		for (const member of members) if (!accountHolders.find((accountHolder) => accountHolder.discordId === member.id)) member.removeRole(role.id, 'Member is not an active Librebird account holder.');
	}
}
