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
	Cascade,
	Collection,
	Entity,
	Enum,
	IdentifiedReference,
	Index,
	ManyToOne,
	OneToMany,
	PrimaryKey,
	Reference,
} from '@mikro-orm/core';
import { Account } from './account.entity';
import { Route } from './route.entity';
import { List } from './list.entity';
import { Mailbox } from './mailbox.entity';
import { DomainRepository } from '../repositories/domain.repository';

@Entity({ customRepository: () => DomainRepository })
export class Domain {
	@PrimaryKey()
	name: string;

	@Index()
	@Enum()
	state = DomainState.Unverified;

	@ManyToOne(() => Account, { wrappedReference: true })
	owner: IdentifiedReference<Account>;

	@OneToMany(
		() => Mailbox,
		(mailbox) => mailbox.domain,
		{ cascade: [Cascade.ALL] },
	)
	mailboxes = new Collection<Mailbox>(this);

	@OneToMany(
		() => Route,
		(route) => route.domain,
		{ cascade: [Cascade.ALL] },
	)
	routes = new Collection<Route>(this);

	@OneToMany(
		() => List,
		(list) => list.domain,
		{ cascade: [Cascade.ALL] },
	)
	lists = new Collection<List>(this);

	constructor(name: string, owner: Account) {
		this.name = name;
		this.owner = Reference.create(owner);
	}

	get unverified() {
		return this.state === DomainState.Unverified;
	}

	get locked() {
		return this.state === DomainState.Locked;
	}

	get active() {
		return this.state === DomainState.Active;
	}
}

export enum DomainState {
	Unverified,
	Locked,
	Active,
}
