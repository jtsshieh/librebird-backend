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

import { Account } from './entities/account.entity';
import { AuditRecord } from './entities/audit-record.entity';
import { Domain } from './entities/domain.entity';
import { Infraction } from './entities/infraction.entity';
import { List } from './entities/list.entity';
import { Mailbox } from './entities/mailbox.entity';
import { Notification } from './entities/notification.entity';
import { Route } from './entities/route.entity';
import { Setting } from './entities/setting.entity';

export default {
	entities: [Account, AuditRecord, Domain, Infraction, List, Mailbox, Notification, Route, Setting ],
	dbName: 'librebird',
	type: 'postgresql',
	clientUrl: process.env.DATABASE_URL,
};
