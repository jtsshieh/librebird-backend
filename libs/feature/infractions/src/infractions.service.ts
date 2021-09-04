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
	Inject,
	Injectable,
} from '@nestjs/common';
import msm from 'ms.macro';
import { ListInfractionDto } from './dto/list-infraction.dto';
import { ClientProxy } from '@nestjs/microservices';
import { GatewayToken } from '@librebird/services/gateway';
import { InjectRepository } from '@mikro-orm/nestjs';
import {
	Account, AccountPermission,
	AccountRepository,
	Infraction, InfractionPenalty,
	InfractionRepository,
} from '@librebird/database';
import { DURATION_FORBIDDEN, DURATION_REQUIRED } from './infractions.constants';

@Injectable()
export class InfractionsService {
	constructor(
		@InjectRepository(Infraction) private readonly infractionRepository: InfractionRepository,
		@InjectRepository(Account) private readonly accountRepository: AccountRepository,
		@Inject(GatewayToken) private readonly gateway: ClientProxy,
	) { }

	async create(
		target: Account | string,
		mod: Account | string,
		action: InfractionPenalty,
		reason: string,
		duration?: number,
	) {
		if (!(target instanceof Account)) {
			target = await this.accountRepository.findOneOrFail(
				target,
				{ failHandler: () => new BadRequestException('Unable to resolve supplied target.') },
			);
		}

		if (!(mod instanceof Account)) {
			mod = await this.accountRepository.findOneOrFail(
				mod,
				{ failHandler: () => new BadRequestException('Failed to resolve supplied moderator') },
			);
		}


		this.validate(target, mod, action, reason, duration);

		const infraction = new Infraction(
			target,
			mod,
			action,
			reason,
			issuedAt: infraction.issuedAt,
			expiresAt: infraction.expiresAt ?? undefined,
		};

		this.gateway.emit<void, Infraction.Create>({ route: 'infraction', event: 'issuing' }, infractionCreatePayload);

		return infraction;
	}

	list(body: ListInfractionDto) {
		const { target, mod, action, issuedBefore, issuedAfter, expiresBefore, expiresAfter } = body;

		// TO-DO test these query conditions
		return this.infractionRepository.find({
			target,
			i,
			action,
			issuedAt: { $lt: issuedBefore, $gt: issuedAfter },
			expiresAt: { $lt: expiresBefore, $gt: expiresAfter },
		});
	}

	validate(target: Account, mod: Account, action: InfractionPenalty, reason?: string, duration?: number) {
		/* eslint-disable nonblock-statement-body-position */
		if (target.hasPermissions([AccountPermission.Administrator]) && mod.system)
			throw new ForbiddenException('You may not warn administrator accounts.');

		if (DURATION_FORBIDDEN.includes(action) && !duration)
			throw new BadRequestException('You cannot supply a duration to these types of infractions.');

		if (DURATION_REQUIRED.includes(action) && duration)
			throw new BadRequestException('You must supply a duration for these types of infractions.');
	}
}
