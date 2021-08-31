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

import { EntityRepository } from '@mikro-orm/postgresql';
import { Domain, DomainState } from '../entities/domain.entity';

export class DomainRepository extends EntityRepository<Domain> {
	findByOwner(owner: string, state = [DomainState.Active]) {
		return this.find({
			owner,
			state,
		});
	}

	findByName(name: string, state = [DomainState.Active]) {
		return this.find({
			name,
			state,
		});
	}

	findUnverified() {
		return this.find({ state: DomainState.Unverified });
	}
}
