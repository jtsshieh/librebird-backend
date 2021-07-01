import { Controller } from '@nestjs/common';
import { EventPattern } from '@nestjs/microservices';
import { LogInfraction } from './log-infraction.interface';
import { InfractionsInfo } from './infractions-info.constants';
import { MessageEmbed } from 'discord.js';
import ms from 'ms';
import { LogUnverifiedDomain } from './log-unverified-domain.interface';
import { BotService } from '../bot/bot.service';
import { PrismaService } from '@librebird/prisma';

@Controller()
export class LoggingController {
	constructor(private readonly bot: BotService, private db: PrismaService) {}

	@EventPattern('log_infraction')
	private async logInfraction({ target, mod, infraction, expiration, reason }: LogInfraction) {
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
