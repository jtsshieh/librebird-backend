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
	Entity, IdentifiedReference,
	ManyToOne,
	PrimaryKey,
	Property,
} from '@mikro-orm/core';
import { Domain } from './domain.entity';
import { Mailbox } from './mailbox.entity';

@Entity()
export class Route {
	@PrimaryKey()
	address: string;

	@Property()
	destination: string;

	@Property({ type: 'boolean' })
	disabled = true;

	@ManyToOne(() => Domain, { wrappedReference: true })
	domain: IdentifiedReference<Domain>;

	@ManyToOne(() => Mailbox, { wrappedReference: true })
	mailbox: IdentifiedReference<Mailbox>;
}
