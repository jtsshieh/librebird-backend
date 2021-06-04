import { forwardRef, HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { Account, Infraction, InfractionType, Permission, Prisma } from '@prisma/client';
import ms from 'ms';
import { EmbedOptions } from 'eris';
import { BotService } from '../../bot/bot.service';
import { PrismaService } from '../../prisma/prisma.service';
import { InfractionsInfo } from './infractions-info.constants';
import { AccountsService } from '../accounts/accounts.service';
import { UpdateInfractionDto } from './dto/update-infraction.dto';
import { ListInfractionDto } from './dto/list-infraction.dto';

@Injectable()
export class InfractionsService {
	constructor(private db: PrismaService, private bot: BotService, @Inject(forwardRef(() => AccountsService)) private accountsService: AccountsService) {}

	async create(
		target: Account | string,
		mod: Account | string,
		type: InfractionType,
		reason?: string,
		duration?: number,
	) {
		const resolvedTarget = await this.accountsService.resolve(target);
		const resolvedMod = await this.accountsService.resolve(mod);

		if (!resolvedTarget) throw new Error('Unable to resolve supplied account.');
		if (!resolvedMod) throw new Error('Unable to resolve supplied moderator.');

		this.validate(resolvedTarget, resolvedMod, type, reason, duration);
		const infraction = await this.db.infraction.create({
			data: {
				targetId: resolvedTarget.id,
				modId: resolvedMod.id,
				type,
				expiryDate: duration && new Date(Date.now() + duration),
				reason,
			},
		});

		await this.log(resolvedTarget, resolvedMod, infraction, reason, infraction.expiryDate);

		return infraction;
	}

	list(listInfractionDto: ListInfractionDto) {
		const { targetId, modId, type, issuedBefore, issuedAfter, expiresBefore, expiresAfter } = listInfractionDto;
		return this.db.infraction.findMany({
			where: {
				targetId,
				modId,
				type,
				issuedAt: { lt: issuedBefore, gt: issuedAfter },
				expiryDate: { lt: expiresBefore, gt: expiresAfter },
			},
		});
	}

	get(infractionId: string) {
		return this.db.infraction.findUnique({ where: { id: infractionId } });
	}

	update(infractionId: string, updateInfractionDto: UpdateInfractionDto) {
		return this.db.infraction.update({ where: { id: infractionId }, data: updateInfractionDto });
	}

	async delete(infractionId: string) {
		await this.db.infraction.delete({ where: { id: infractionId } });
	}

	validate(target: Account, mod: Account, infractionType: InfractionType, reason?: string, duration?: number) {
		if (target.permissions.includes(Permission.ADMINISTRATOR) && mod.username !== 'SYSTEM') throw new HttpException('You cannot warn administrator accounts.', HttpStatus.FORBIDDEN);
		const validateCondition = (condition: boolean, [errorMessage, statusCode]: [string, HttpStatus]) => {
			if (condition) throw new HttpException(errorMessage, statusCode);
		};

		const disallowDuration = () => validateCondition(duration !== undefined, ['You cannot supply a duration to these types of infractions.', HttpStatus.BAD_REQUEST]);

		switch (infractionType) {
			case InfractionType.GENERIC:
				break;
			case InfractionType.LOCK:
				validateCondition(target.locked, ['This account is already locked.', HttpStatus.FORBIDDEN] );
				validateCondition(duration < ms('12h'), ['You may not lock accounts for under the duration of 12 hours.', HttpStatus.FORBIDDEN]);
				break;

			case InfractionType.UNLOCK:
				validateCondition(!target.locked, ['This account is not locked.', HttpStatus.FORBIDDEN]);
				disallowDuration();
				break;

			case InfractionType.FREEZE:
				validateCondition(target.locked, ['This account is already locked.', HttpStatus.FORBIDDEN]);
				break;

			case InfractionType.CREATE:
				disallowDuration();
				break;

			case InfractionType.DELETE:
				validateCondition(!target.active, ['This account is not active.', HttpStatus.FORBIDDEN]);
				disallowDuration();
				break;

			case InfractionType.WARN:
				validateCondition(!reason, ['You must include a reason when warning accounts.', HttpStatus.FORBIDDEN]);
				disallowDuration();
				break;

			case InfractionType.BAN:
				validateCondition(!reason, ['You must include a reason when banning accounts.', HttpStatus.FORBIDDEN]);
				validateCondition(target.banned, ['This account is already banned.', HttpStatus.FORBIDDEN]);
				validateCondition(duration < ms('7d'), ['You may not lock accounts for under the duration of 1 week.', HttpStatus.FORBIDDEN]);
				break;

			case InfractionType.UNBAN:
				validateCondition(!target.banned, ['This account is not banned.', HttpStatus.FORBIDDEN]);
				disallowDuration();
				break;

			default: throw new HttpException('Please supply a valid infraction type.', HttpStatus.BAD_REQUEST);
		}
	}

	async log(target: Account, mod: Account, infraction: Infraction, reason?: string, expiration?: Date ) {
		const { title, color } = InfractionsInfo[infraction.type];

		const embed: EmbedOptions = {
			title,
			color,
			timestamp: new Date(),
			fields: [
				{
					name: 'Account',
					value: `${target.username} (<@!${target.discordId}>)`,
					inline: true,
				},
				{
					name: 'Moderator',
					value: `${mod.username} (<@!${mod.discordId}>)`,
					inline: true,
				},
			],
			footer: { text: infraction.id },
		};
		if (expiration || reason) embed.fields.push({ name: '\u200B', value: '\u200B' });
		if (expiration) embed.fields.push({ name: 'Duration', value: `${ms(expiration.getTime() - Date.now(), { long: true })} (expires at ${expiration.toUTCString()})`, inline: true });
		if (reason) embed.fields.push({ name: 'Reason', value: reason, inline: true });

		await this.bot.createMessage(this.bot.channels.actions, { embed }).catch();
		await this.bot.createDMMessage(target.discordId, { embed }).catch();
	}
}
