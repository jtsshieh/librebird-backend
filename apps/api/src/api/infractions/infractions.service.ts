import { BadRequestException, ForbiddenException, forwardRef, HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { Account, InfractionType, Permission, Prisma } from '@prisma/client';
import msm from 'ms.macro';
import { UpdateInfractionDto } from './dto/update-infraction.dto';
import { ListInfractionDto } from './dto/list-infraction.dto';
import { AccountsService } from '../accounts/accounts.service';
import { PrismaService } from '@librebird/prisma';
import { ClientProxy } from '@nestjs/microservices';
import { BotService, LogInfraction } from '@librebird/bot-service';

@Injectable()
export class InfractionsService {
	constructor(private readonly db: PrismaService,
		@Inject(forwardRef(() => AccountsService)) private readonly accounts: AccountsService,
		@Inject(BotService) private bot: ClientProxy) { }

	async create(
		target: Account | string,
		mod: Account | string,
		type: InfractionType,
		reason?: string,
		duration?: number,
	) {
		target = await this.accounts.resolve(target) as Account;
		if (!target) throw new Error('Unable to resolve supplied target.');
		mod = await this.accounts.resolve(mod) as Account;
		if (!mod) throw new Error('Unable to resolve supplied moderator.');

		this.validate(target, mod, type, reason, duration);

		const data: Prisma.InfractionCreateInput = {
			target: { connect: { id: target.id } },
			mod: { connect: { id: mod.id } },
			type,
			reason,
		};

		if (duration) data.expiryDate = new Date(Date.now() + duration);

		const infraction = await this.db.infraction.create({ data });

		this.bot.emit<LogInfraction>(
			'log-infraction',
			{ target, mod, infraction, reason, expiration: infraction.expiryDate?.getTime() ?? undefined },
		);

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
				validateCondition(duration !== undefined && duration < msm('7d'), ['You may not lock accounts for under the duration of 1 week.', HttpStatus.FORBIDDEN]);
				break;

			case InfractionType.UNBAN:
				disallowDuration();
				break;

			default: throw new BadRequestException('Please supply a valid infraction type.');
		}
	}
}
