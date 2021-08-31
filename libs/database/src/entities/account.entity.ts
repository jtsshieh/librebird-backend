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
	BlobType,
	Collection,
	Entity,
	Enum,
	OneToMany,
	PrimaryKey,
	Property,
	Unique,
} from '@mikro-orm/core';
import cuid from 'cuid';
import { Domain } from './domain.entity';
import { List } from './list.entity';
import { Mailbox } from './mailbox.entity';
import { AccountRepository } from '../repositories/account.repository';
import { SYSTEM_ACCOUNT } from '../database.constants';
import { Notification } from './notification.entity';

@Entity({ customRepository: () => AccountRepository })
export class Account {
	@PrimaryKey({ type: 'string' })
	id = cuid();

	@Enum()
	state = AccountState.Active;

	@Property()
	name: string;

	@Unique()
	@Property()
	email: string;

	@Property({ type: BlobType, nullable: true })
	profilePicture?: Buffer;

	@Enum({ items: () => AccountPermission, array: true })
	permissions: AccountPermission[] = [];

	@Property()
	ipAddresses: string[];

	@Property()
	pin: string;

	@Property()
	revokedTokens: string[] = [];

	@Property()
	logins: Date[] = [];

	@OneToMany(() => Notification, (notification) => notification.target)
	notifications = new Collection<Notification>(this);

	@OneToMany(() => Notification, (notification) => notification.notifier)
	notices = new Collection<Notification>(this);

	@OneToMany(() => Domain, (domain) => domain.owner)
	domains = new Collection<Domain>(this);

	@OneToMany(() => Mailbox, (mailbox) => mailbox.owner)
	mailboxes = new Collection<Mailbox>(this);

	@OneToMany(() => List, (list) => list.owner)
	lists = new Collection<List>(this);

	constructor(
		name: string,
		email: string,
		ipAddress: string,
		pin: string,
	) {
		this.name = name;
		this.email = email;
		this.ipAddresses = [ipAddress];
		this.pin = pin;
	}

	get active() {
		return this.state === AccountState.Active;
	}

	get locked() {
		return this.state === AccountState.Locked;
	}

	get frozen() {
		return this.state === AccountState.Frozen;
	}

	get suspended() {
		return this.state === AccountState.Suspended;
	}

	get disabled() {
		return this.state === AccountState.Disabled;
	}

	get system() {
		return this.id === SYSTEM_ACCOUNT;
	}

	hasPermissions(permissions: AccountPermission[]) {
		return this.permissions.some((permission) => permissions.includes(permission));
	}
}

export enum AccountState {
	Active,
	Locked,
	Frozen,
	Suspended,
	Disabled,
}

export enum AccountPermission {
	Administrator,
	Accounts,
	Domains,
	Mailboxes,
}
