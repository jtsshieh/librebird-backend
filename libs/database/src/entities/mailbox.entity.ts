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
	Collection,
	Entity, IdentifiedReference,
	ManyToOne,
	OneToMany,
	PrimaryKey,
	Property,
} from '@mikro-orm/core';
import { Account } from './account.entity';
import { Route } from './route.entity';
import { Domain } from './domain.entity';
import { hash } from 'argon2';

@Entity()
export class Mailbox {
	@PrimaryKey()
	username: string;

	@Property()
	password: string;

	@Property({ type: 'boolean' })
	disabled = false;

	@ManyToOne(() => Account, { wrappedReference: true })
	owner: IdentifiedReference<Account>;

	@ManyToOne(() => Domain, { wrappedReference: true })
	domain: IdentifiedReference<Domain>;

	@OneToMany(() => Route, (route) => route.mailbox)
	routes = new Collection<Route>(this);

	constructor(username: string, password: string) {
		this.username = username;
		this.password = password;
	}

	static async create(username: string, password: string) {
		return new Mailbox(username, await hash(password));
	}
}
