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

import {
	BadRequestException,
	ForbiddenException,
	forwardRef,
	HttpException,
	HttpStatus,
	Inject,
	Injectable,
} from '@nestjs/common';
import { Account, Action, Permission, Prisma } from '@prisma/client';
import msm from 'ms.macro';
import { UpdateInfractionDto } from './dto/update-infraction.dto';
import { ListInfractionDto } from './dto/list-infraction.dto';
import { AccountsService } from '../accounts/accounts.service';
import { PrismaService } from '@librebird/prisma';
import { ClientProxy } from '@nestjs/microservices';
import { BotToken, Infraction } from '@librebird/microservices/bot';
import { GatewayToken } from '@librebird/microservices/gateway';

@Injectable()
export class InfractionsService {
	constructor(
		private readonly db: PrismaService,
		@Inject(forwardRef(() => AccountsService)) private readonly accounts: AccountsService,
		@Inject(BotToken) private bot: ClientProxy,
		@Inject(GatewayToken) private gateway: ClientProxy,
	) { }

	async create(
		target: Account | string,
		mod: Account | string,
		action: Action,
		reason?: string,
		duration?: number,
	) {
		target = await this.accounts.resolve(target) as Account;
		if (!target) throw new Error('Unable to resolve supplied target.');
		mod = await this.accounts.resolve(mod) as Account;
		if (!mod) throw new Error('Unable to resolve supplied moderator.');

		this.validate(target, mod, action, reason, duration);

		const data: Prisma.InfractionCreateInput = {
			target: { connect: { id: target.id } },
			mod: { connect: { id: mod.id } },
			action,
			reason,
		};

		if (duration) data.expiresAt = new Date(Date.now() + duration);

		const infraction = await this.db.infraction.create({ data });

		const infractionCreatePayload = {
			id: infraction.id,
			target,
			action,
			mod,
			infraction,
			reason,
			issuedAt: infraction.issuedAt,
			expiresAt: infraction.expiresAt ?? undefined,
		};

		this.bot.emit<void, Infraction.Create>(
			{ route: 'infraction', event: 'issuing' },
			infractionCreatePayload,
		);
		this.gateway.emit<void, Infraction.Create>({ route: 'infraction', event: 'issuing' }, infractionCreatePayload);

		return infraction;
	}

	list(body: ListInfractionDto) {
		const { target, mod, action, issuedBefore, issuedAfter, expiresBefore, expiresAfter } = body;
		return this.db.infraction.findMany({
			where: {
				targetId: target,
				modId: mod,
				action,
				issuedAt: { lt: issuedBefore, gt: issuedAfter },
				expiresAt: { lt: expiresBefore, gt: expiresAfter },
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

	validate(target: Account, mod: Account, action: Action, reason?: string, duration?: number) {
		if (target.permissions.includes(Permission.ADMINISTRATOR) && mod.username !== 'SYSTEM') throw new ForbiddenException('You may not warn administrator accounts.');
		const validateCondition = (condition: boolean, [errorMessage, statusCode]: [string, HttpStatus]) => {
			if (condition) throw new HttpException(errorMessage, statusCode);
		};

		const disallowDuration = () => validateCondition(duration !== undefined, ['You cannot supply a duration to these types of infractions.', HttpStatus.BAD_REQUEST]);

		switch (action) {
			case Action.GENERIC:
				break;

			case Action.LOCK:
				validateCondition(duration !== undefined && duration < msm('12h'), ['You may not lock accounts for under the duration of 12 hours.', HttpStatus.FORBIDDEN]);
				break;

			case Action.UNLOCK:
				disallowDuration();
				break;

			case Action.FREEZE:
				break;

			case Action.CREATE:
				disallowDuration();
				break;

			case Action.DELETE:
				disallowDuration();
				break;

			case Action.WARN:
				validateCondition(!reason, ['You must include a reason when warning accounts.', HttpStatus.FORBIDDEN]);
				disallowDuration();
				break;

			case Action.SUSPEND:
				validateCondition(!reason, ['You must include a reason when suspending accounts.', HttpStatus.FORBIDDEN]);
				validateCondition(duration !== undefined && duration < msm('7d'), ['You may not suspend accounts for under the duration of 1 week.', HttpStatus.FORBIDDEN]);
				break;

			case Action.UNSUSPEND:
				disallowDuration();
				break;

			default: throw new BadRequestException('Please supply a valid infraction type.');
		}
	}
}
