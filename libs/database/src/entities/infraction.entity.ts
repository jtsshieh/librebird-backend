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

import { Entity, Enum, Index, Property } from '@mikro-orm/core';
import { InfractionRepository } from '../repositories/infraction.repository';
import { Account } from './account.entity';
import { Notification } from './notification.entity';

@Entity({ customRepository: () => InfractionRepository })
export class Infraction extends Notification {
	@Enum()
	@Index()
	penalty: InfractionPenalty;

	@Property({ nullable: true })
	expiresAt?: Date;

	constructor(target: Account, issuer: Account, action: InfractionPenalty, message: string, expiresAt?: Date) {
		super(target, issuer, message);
		this.penalty = action;
		this.expiresAt = expiresAt;
	}
}

export enum InfractionPenalty {
	Warn,

	Lock,
	Unlock,

	Freeze,
	Unfreeze,

	Suspend,
	Unsuspend,
}
