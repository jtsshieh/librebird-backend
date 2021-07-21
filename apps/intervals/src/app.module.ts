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
import { ExpireInterval } from './moderation/expire.interval';
import { MembersInterval } from './bot/members.interval';
import { PrismaModule } from '@librebird/prisma';
import { QuotaQueueTransport } from '@librebird/queues';
import { QuotaInterval } from './moderation/quota.interval';
import { ApprovalQueue } from './domain/approval-queue.interval';
import { DeactivateDomainInterval } from './domain/deactivate-domain.interval';
import { BotTransport } from '@librebird/services/bot';
import { AssemblyModule } from '@librebird/config';
import { AccountsModule } from '../../../libs/feature/accounts/src';
import { InfractionsModule } from '../../../libs/feature/infractions/src';
import { DomainsModule } from '../../../libs/feature/domains/src';

@Module({
	imports: [
		AssemblyModule,
		PrismaModule,
		AccountsModule,
		InfractionsModule,
		BotTransport,
		QuotaQueueTransport,
		DomainsModule,
	],
	providers: [
		MembersInterval,
		ExpireInterval,
		QuotaInterval,
		ApprovalQueue,
		DeactivateDomainInterval,
	],
})
export class AppModule { }
