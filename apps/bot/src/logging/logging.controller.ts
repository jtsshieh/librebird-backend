import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { LogInfractionDto } from './dto/log-infraction.dto';
import { InfractionsInfo } from './constants/infractions-info.constants';
import { MessageEmbed } from 'discord.js';
import ms from 'ms';
import { BotService } from '../bot/bot.service';
import { LogUnverifiedDomainDto } from './dto/log-unverified-domain.dto';
import { LogVerifiedDomainDto } from './dto/log-verified-domain.dto';

@Controller()
export class LoggingController {
	constructor(private readonly bot: BotService) {}

	@EventPattern('log_infraction')
	private async logInfraction(@Payload() { target, mod, infraction, expiration, reason }: LogInfractionDto) {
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
	private async logUnverifiedDomain(@Payload() { name, added, owner }: LogUnverifiedDomainDto) {
		const embed = new MessageEmbed()
			.setTitle('Domain added to the approval queue')
			.setColor('GREY')
			.addField('Domain', name, true)
			.addField('Owner', `${owner.username} (<@!${owner.discordId}>)`, true)
			.setFooter('Added on: ')
			.setTimestamp(added);

		const channel = this.bot.settings.channels.actions;
		await channel.send(embed);

		(await this.bot.users.fetch(owner.discordId))?.send(embed).catch();
	}

	@EventPattern('log_verified_domain')
	private async logVerifiedDomain(@Payload() { name, created, owner }: LogVerifiedDomainDto) {
		const embed = new MessageEmbed()
			.setTitle('Domain has been approved')
			.setColor('GREEN')
			.addField('Domain', name, true)
			.addField('Owner', `${owner.username} (<@!${owner.discordId}>)`, true)
			.setFooter('Added on: ')
			.setTimestamp(created);

		const channel = this.bot.settings.channels.actions;
		await channel.send(embed);

		(await this.bot.users.fetch(owner.discordId))?.send(embed).catch();
	}
}
