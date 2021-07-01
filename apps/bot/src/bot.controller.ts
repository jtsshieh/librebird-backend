import { Controller } from '@nestjs/common';
import { BotService } from './bot.service';
import { EventPattern, MessagePattern } from '@nestjs/microservices';
import { MessageEmbed } from 'discord.js';
import ms from 'ms';
import { LogInfraction } from './log-infraction.interface';
import { InfractionsInfo } from './infractions-info.constants';
import { PrismaService } from '@librebird/prisma';
import { LogUnverifiedDomain } from './log-unverified-domain.interface';

@Controller()
export class BotController {
	constructor(private readonly bot: BotService, private db: PrismaService) {}

	@MessagePattern( 'fetch_user')
	async fetchUser(id: string) {
		const user = await this.bot.users.fetch(id);

		return {
			username: user.username,
			discriminator: user.discriminator,
			id: user.id,
			avatarURL: user.avatarURL({ size: 4096 }),
		};
	}

	@EventPattern('check_roles')
	async checkRoles() {
		const accountHolders = await this.db.account.findMany({ where: { active: true, username: { not: 'SYSTEM' } } });

		const { guild } = this.bot.settings;
		const role = this.bot.settings.roles.user;

		await guild.members.fetch();

		for (const accountHolder of accountHolders) {
			const member = await guild.members.fetch(accountHolder.discordId);

			if (!member.roles.cache.has(role.id)) member.roles.add(role.id, 'Member is a registered Librebird account holder.');
		}

		const members = guild.members.cache.filter((member) => member.roles.cache.has(role.id));
		for (const [, member] of members) if (!accountHolders.find((accountHolder) => accountHolder.discordId === member.id)) member.roles.remove(role.id, 'Member is not an active Librebird account holder.');
	}

	@EventPattern('log_infraction')
	private async logInfraction(data: LogInfraction) {
		const { target, mod, infraction, expiration, reason } = data;

		const { title, color } = InfractionsInfo[infraction.type];

		const embed = new MessageEmbed()
			.setTitle(title)
			.setColor(color)
			.addField('Account', `${target.username} (<@!${target.discordId}>)`, true)
			.addField('Moderator', `${mod.username} (<@!${mod.discordId}>)`, true)
			.setFooter(infraction.id)
			.setTimestamp();

		if (expiration || reason) embed.addField('\u200B', '\u200B');
		if (expiration) embed.addField('Duration', `${ms(new Date(expiration).getTime() - Date.now(), { long: true })} (expires at ${new Date(expiration).toUTCString()})`, true);
		if (reason) embed.addField('Reason', reason, true);

		const channel = this.bot.settings.channels.actions;
		await channel.send(embed);

		(await this.bot.users.fetch(target.discordId))?.send(embed).catch();
	}

	@EventPattern('log_unverified_domain')
	private async logUnverifiedDomain({ name, added, owner }: LogUnverifiedDomain) {
		const embed = new MessageEmbed()
			.setTitle('Domain added to the approval queue')
			.setColor('green')
			.addField('Domain', name, true)
			.addField('Owner', `${owner.username} (<@!${owner.discordId}>`)
			.setFooter('Added on: ')
			.setTimestamp(added);

		const channel = this.bot.settings.channels.actions;
		await channel.send(embed);
	}
}
