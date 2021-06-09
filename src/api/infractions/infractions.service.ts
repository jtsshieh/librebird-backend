import { BadRequestException, ForbiddenException, forwardRef, HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { Account, Infraction, InfractionType, Permission, Prisma } from '@prisma/client';
import msm from 'ms.macro';
import { BotService } from '../../bot/bot.service';
import { PrismaService } from '../../prisma/prisma.service';
import { InfractionsInfo } from './infractions-info.constants';
import { UpdateInfractionDto } from './dto/update-infraction.dto';
import { ListInfractionDto } from './dto/list-infraction.dto';
import { MessageEmbed } from 'discord.js';
import ms from 'ms';
import { AccountsService } from '../accounts/accounts.service';

@Injectable()
export class InfractionsService {
	constructor(private readonly db: PrismaService, private readonly bot: BotService, @Inject(forwardRef(() => AccountsService)) private readonly accounts: AccountsService) { }

	async create(
		target: Account | string,
		mod: Account | string,
		type: InfractionType,
		reason?: string,
		duration?: number,
	) {
		const resolvedTarget = await this.accounts.resolve(target);
		if (!resolvedTarget) throw new Error('Unable to resolve supplied target account.');
		const resolvedMod = await this.accounts.resolve(mod);
		if (!resolvedMod) throw new Error('Unable to resolve supplied mod account');

		this.validate(resolvedTarget, resolvedMod, type, reason, duration);

		const data: Prisma.InfractionCreateInput = {
			target: { connect: { id: resolvedTarget.id } },
			mod: { connect: { id: resolvedMod.id } },
			type,
			reason,
		};

		if (duration) data.expiryDate = new Date(Date.now() + duration);

		const infraction = await this.db.infraction.create({ data });

		await this.log(resolvedTarget, resolvedMod, infraction, reason, infraction.expiryDate ?? undefined);

		return infraction;
	}

	list(body: ListInfractionDto) {
		const { target, mod, type, issuedBefore, issuedAfter, expiresBefore, expiresAfter } = body;
		return this.db.infraction.findMany({
			where: {
				targetId: target,
				modId: mod,
				type,
				issuedAt: { lt: issuedBefore, gt: issuedAfter },
				expiryDate: { lt: expiresBefore, gt: expiresAfter },
			},
		});
	}

	get(id: string) {
		return this.db.infraction.findUnique({ where: { id } });
	}

	update(id: string, body: UpdateInfractionDto) {
		return this.db.infraction.update({ where: { id }, data: body });
	}

	async delete(id: string) {
		await this.db.infraction.delete({ where: { id } });
	}

	validate(target: Account, mod: Account, infractionType: InfractionType, reason?: string, duration?: number) {
		if (target.permissions.includes(Permission.ADMINISTRATOR) && mod.username !== 'SYSTEM') throw new ForbiddenException('You may not warn administrator accounts.');
		const validateCondition = (condition: boolean, [errorMessage, statusCode]: [string, HttpStatus]) => {
			if (condition) throw new HttpException(errorMessage, statusCode);
		};

		const disallowDuration = () => validateCondition(duration !== undefined, ['You cannot supply a duration to these types of infractions.', HttpStatus.BAD_REQUEST]);

		switch (infractionType) {
			case InfractionType.GENERIC:
				break;
			case InfractionType.LOCK:
				validateCondition(duration !== undefined && duration < msm('12h'), ['You may not lock accounts for under the duration of 12 hours.', HttpStatus.FORBIDDEN]);
				break;

			case InfractionType.UNLOCK:
				disallowDuration();
				break;

			case InfractionType.FREEZE:
				break;

			case InfractionType.CREATE:
				disallowDuration();
				break;

			case InfractionType.DELETE:
				disallowDuration();
				break;

			case InfractionType.WARN:
				validateCondition(!reason, ['You must include a reason when warning accounts.', HttpStatus.FORBIDDEN]);
				disallowDuration();
				break;

			case InfractionType.BAN:
				validateCondition(!reason, ['You must include a reason when banning accounts.', HttpStatus.FORBIDDEN]);
				validateCondition( duration !== undefined && duration < msm('7d'), ['You may not lock accounts for under the duration of 1 week.', HttpStatus.FORBIDDEN]);
				break;

			case InfractionType.UNBAN:
				disallowDuration();
				break;

			default: throw new BadRequestException('Please supply a valid infraction type.');
		}
	}

	private async log(target: Account, mod: Account, infraction: Infraction, reason?: string, expiration?: Date) {
		const { title, color } = InfractionsInfo[infraction.type];

		const embed = new MessageEmbed()
			.setTitle(title)
			.setColor(color)
			.addField('Account', `${target.username} (<@!${target.discordId}>)`, true)
			.addField('Moderator', `${mod.username} (<@!${mod.discordId}>)`, true)
			.setFooter(infraction.id)
			.setTimestamp();

		if (expiration || reason) embed.addField('\u200B', '\u200B');
		if (expiration) embed.addField('Duration', `${ms(expiration.getTime() - Date.now(), { long: true })} (expires at ${expiration.toUTCString()})`, true);
		if (reason) embed.addField('Reason', reason, true);

		const channel = this.bot.settings.channels.actions;
		await channel.send(embed);

		(await this.bot.users.fetch(target.discordId))?.send(embed).catch();
	}
}
