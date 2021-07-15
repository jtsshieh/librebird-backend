/* This file is a part of Librebird.
 *
 * Copyright (C) 2021 Rahul Kissoon <weeb_hiroyuki@outlook.com>, Justin Shieh <jtsshieh@outlook.com>
 *
 * Librebird is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * Librebird is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS for a particular purpose.  See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * with Librebird.  If not, see <https://www.gnu.org/licenses/>.
 */

import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { MessageEmbed } from 'discord.js';
import ms from 'ms';
import { Domain, Infraction } from '@librebird/microservices/bot';
import { Infractions } from './infractions.constants';
import { LoggingService } from './logging.service';
import { stripIndents } from 'common-tags';
import { bold, codeBlock, hyperlink, inlineCode } from '@discordjs/builders';

@Controller()
export class LoggingController {
	constructor(private readonly logging: LoggingService) { }

	@EventPattern({ route: 'domain', event: 'binding' })
	async bindDomain(@Payload() { name, account, dkimKey, boundAt }: Domain.Binding) {
		const embeds = {
			log: new MessageEmbed()
				.setTitle('Domain Bound')
				.setColor(0x369468)
				.addField('Domain', name, true)
				.addField('Account', `${account.username} (<!@${account.discordId}>)`, true)
				.setTimestamp(boundAt),
			dm: new MessageEmbed()
				.setTitle('Domain Activated')
				.setColor(0x369468)
				.setDescription(`Congratulations! Your domain, ${bold(name)}, has been verified and activated. To protect your domain from fraud, forgery, and abuse, you should complete these additional steps.`)
				.addField(
					'DomainKeys Identified Mail',
					stripIndents`${hyperlink('DomainKeys Identified Mail', 'https://datatracker.ietf.org/doc/html/rfc4871')} (DKIM) is a cryptographic email authentication standard designed to detect email spoofing, a technique often exploited for phishing.
					Create a new TXT record for ${inlineCode(`dkim._domainkey.${name}`)} with the public key below.
					${codeBlock(dkimKey)}`,
				)
				.addField(
					'Sender Policy Framework',
					stripIndents`${hyperlink('Sender Policy Framework', 'https://datatracker.ietf.org/doc/html/rfc7208')} (SPF) prevents the forgery of your emails by quarantining or rejecting emails originating from an undesignated host.
					By default, to permit your mail exchange hosts, you may create a TXT record with the content below.
					${codeBlock('v=spf1 a mx-all')}
					_Alternatively, you may utilize https://www.spf-record.com/generator to assist you with configuring additional policies, and authorized IP addresses and/or hostnames._`,
				)
				.addField(
					'Domain-based Message Authentication, Reporting, and Conformance',
					stripIndents`${hyperlink('Domain-based Message Authentication, Reporting and Conformance', 'https://datatracker.ietf.org/doc/html/rfc7489')} (DMARC) is a scalable email authentication protocol designed to identify and report forgery by leveraging the aforementioned techniques.
					Add a new TXT record for \`_dmarc.${name}\`. When forgery is detected, a report will be emailed to you and the forged email will be rejected.
					${codeBlock(`v=DMARC1; p=reject; ruf=mailto:${account.email}; fo=1; adkim=s; aspf=s;`)}`,
				)
				.setTimestamp(boundAt),
		};

		await this.logging.log(embeds.log);
		await this.logging.dm(account.discordId, embeds.dm);
	}

	@EventPattern({ route: 'domain', event: 'queueing' })
	async queueDomain(@Payload() { name, account, queuedAt }: Domain.Queueing) {
		const embeds = {
			log: new MessageEmbed()
				.setTitle('Domain Queued')
				.setColor(0xffc853)
				.addField('Domain', name, true)
				.addField('Account', `${account.username}(<!@${account.discordId}>)`, true)
				.setTimestamp(queuedAt),
			dm: new MessageEmbed()
				.setTitle('Domain Queued')
				.setColor(0xffc853)
				.setDescription(`Your domain, ${bold(name)}, has been queued, and is pending verification. To prevent fraud and abuse, you'll be required to set a mail exchange record for ${inlineCode(name)}, with the priority of ${inlineCode('0')}, pointing to \`${this.logging.hostname}\`.`)
				.setTimestamp(queuedAt),
		};

		await this.logging.log(embeds.log);
		await this.logging.dm(account.discordId, embeds.dm);
	}

	@EventPattern({ route: 'infraction', event: 'issuing' })
	async issueInfraction(@Payload() { target, mod, action, id, reason, issuedAt, expiresAt }: Infraction.Create) {
		const { title, color } = Infractions[action];

		const embed = new MessageEmbed()
			.setTitle(title)
			.setColor(color)
			.addField('Account', `${target.username} (<@!${target.discordId}>)`, true)
			.addField('Moderator', `${mod.username} (<@!${mod.discordId}>)`, true)
			.setFooter(id)
			.setTimestamp(issuedAt);

		if (expiresAt || reason) embed.addField('\u200B', '\u200B');
		if (expiresAt) embed.addField('Duration', `${ms(new Date(expiresAt).getTime() - Date.now(), { long: true })} (expires at ${new Date(expiresAt).toUTCString()})`, true);
		if (reason) embed.addField('Reason', reason, true);

		await this.logging.send(target.discordId, embed);
	}
}
