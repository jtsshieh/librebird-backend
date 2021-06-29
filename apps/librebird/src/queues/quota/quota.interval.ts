import { Permission } from '@prisma/client';
import { Injectable } from '@nestjs/common';
import ms from 'ms.macro';
import { Interval } from '../../intervals/interval.base';
import { ConfigService } from '@nestjs/config';
import convertSize from 'convert-size';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { QuotaJob } from './quota-job.interface';
import { PrismaService } from '../../prisma/prisma.service';
import { AccountsService } from '../../api/accounts/accounts.service';

@Injectable()
export class QuotaInterval extends Interval {
	private readonly quota: number;

	constructor(private readonly db: PrismaService, private readonly config: ConfigService, private readonly accounts: AccountsService, @InjectQueue('quota') private quotaQueue: Queue<QuotaJob>) {
		super(QuotaInterval.name, ms('10m'));

		this.quota = this.config.get('quota') || 1e10;
	}

	async execute() {
		const accounts = await this.db.account.findMany({
			where: { locked: false, active: true, NOT: { permissions: { has: Permission.ADMINISTRATOR } } },
			include: { domains: true, mailboxes: true },
		});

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
