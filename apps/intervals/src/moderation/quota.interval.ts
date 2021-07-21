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

import { Permission } from '@prisma/client';
import { Injectable } from '@nestjs/common';
import ms from 'ms.macro';
import { Interval } from '../interval.base';
import { ConfigService } from '@nestjs/config';
import convertSize from 'convert-size';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { PrismaService } from '@librebird/prisma';
import { QuotaJob, QuotaQueue } from '@librebird/queues';
import { AccountsService } from '../../../../libs/feature/accounts/src';

@Injectable()
export class QuotaInterval extends Interval {
	private readonly quota: number;

	constructor(
		private readonly db: PrismaService,
		private readonly config: ConfigService,
		private readonly accounts: AccountsService,
		@InjectQueue(QuotaQueue) private quotaQueue: Queue<QuotaJob>,
	) {
		super(QuotaInterval.name, ms('10m'));

		this.quota = this.config.get('quota') || 1e10;
	}

	async execute() {
		const accounts = await this.db.account.findMany({
			where: { locked: false, NOT: { permissions: { has: Permission.ADMINISTRATOR } } },
			include: { domains: true, mailboxes: true, security: true },
		});
		accounts.filter((account) => !account.security?.suspended);

		for (const account of accounts) {
			const job = await this.quotaQueue.add({
				domains: account.domains.map((domain) => domain.name),
				mailboxes: account.mailboxes.map((mailbox) => mailbox.address),
			});

			(async () => {
				const usedSpace: number = await job.finished();
				if (usedSpace > this.quota) await this.accounts.lock(account, 'SYSTEM', `Account exceeded maximum storage quota (${convertSize(this.quota, 'GB')}).`);
			})();
		}
	}
}
