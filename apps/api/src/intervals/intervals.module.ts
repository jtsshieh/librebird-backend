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

import { Module } from '@nestjs/common';
import { InfractionsModule } from '../api/infractions/infractions.module';
import { ExpireInterval } from './expire.interval';
import { MembersInterval } from './members.interval';
import { PrismaModule } from '@librebird/prisma';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AccountsModule } from '../api/accounts/accounts.module';
import { QuotaQueueLoader } from '@librebird/queues';
import { QuotaInterval } from './quota.interval';
import { DomainsModule } from '../api/domains/domains.module';
import { ApprovalQueue } from './approval-queue.interval';
import { DeactivateDomainInterval } from './deactivate-domain.interval';

@Module({
	imports: [
		PrismaModule,
		AccountsModule,
		InfractionsModule,
		ClientsModule.register([{ name: 'BOT_SERVICE', transport: Transport.TCP }]),
		QuotaQueueLoader,
		DomainsModule,
	],
	providers: [MembersInterval, ExpireInterval, QuotaInterval, ApprovalQueue, DeactivateDomainInterval],
})
export class Intervals { }
