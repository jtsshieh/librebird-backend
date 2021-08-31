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
	Entity,
	PrimaryKey,
	Property,
	IdentifiedReference,
	ManyToOne,
	Reference,
} from '@mikro-orm/core';
import { v4 as uuid } from 'uuid';
import { Account } from './account.entity';
import { NotificationRepository } from '../repositories/notification.repository';

@Entity({
	discriminatorColumn: 'type',
	customRepository: () => NotificationRepository,
})
export class Notification {
	@PrimaryKey({ type: 'string' })
	id = uuid();

	@Property({ type: Date })
	dispatchedAt = new Date();

	@Property({ type: 'boolean' })
	read = false;

	@Property({ nullable: true })
	message?: string;

	@ManyToOne(() => Account, { wrappedReference: true })
	target: IdentifiedReference<Account>;

	@ManyToOne(() => Account, { wrappedReference: true })
	notifier: IdentifiedReference<Account>;

	constructor(target: Account, notifier: Account, message?: string) {
		this.target = Reference.create(target);
		this.notifier = Reference.create(notifier);
		this.message = message;
	}
}
