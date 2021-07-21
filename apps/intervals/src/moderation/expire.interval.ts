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

import { Injectable } from '@nestjs/common';
import { Action } from '@prisma/client';
import ms from 'ms.macro';
import { Interval } from '../interval.base';
import { PrismaService } from '@librebird/prisma';
import { InfractionsService } from '../../../../libs/feature/infractions/src';

@Injectable()
export class ExpireInterval extends Interval {
	constructor(private readonly db: PrismaService, private readonly infractions: InfractionsService) {
		super(ExpireInterval.name, ms('30s'));
	}

	async execute() {
		const infractions = await this.db.infraction.findMany({
			where: {
				action: { in: [Action.LOCK, Action.FREEZE, Action.SUSPEND] },
				expiresAt: { lt: new Date() },
			},
			include: { target: true, mod: true },
		});

		for (const infraction of infractions) {
			const opposite = infraction.action === Action.SUSPEND ? Action.UNSUSPEND : Action.UNLOCK;

			await this.infractions.create(
				infraction.target,
				infraction.mod,
				opposite,
				`Initial infraction issued at ${infraction.issuedAt.toUTCString()} has expired.`,
			);
		}
	}
}
