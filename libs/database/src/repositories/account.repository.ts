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
import { Account, AccountPermission, SYSTEM_ACCOUNT_ID } from '../entities/account.entity';

export class AccountRepository extends EntityRepository<Account> {
	findByEmail(emailAddress: string) {
		return this.findOne({ emailAddress });
	}

	findLocked() {
		return this.find({ locked: false, permissions: { $not: [AccountPermission.Administrator] } });
	}

	resolveSystemAccount() {
		return this.findOne(SYSTEM_ACCOUNT_ID);
	}
}
