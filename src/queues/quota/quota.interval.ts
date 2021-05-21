import { Permission } from '.prisma/client';
import { Injectable } from '@nestjs/common';
import ms from 'ms';
import { PrismaService } from 'src/prisma/prisma.service';
import { Interval } from '../../api/accounts/interval';
import { ConfigService } from '@nestjs/config';
import { AccountsService } from 'src/api/accounts/accounts.service';
import convertSize from 'convert-size';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { QuotaJob } from './quota-job.interface';

@Injectable()
export class QuotaInterval extends Interval {
	private quota = <number>(this.config.get('quota')) || 10000000000;

	constructor(private db: PrismaService, private config: ConfigService, private accounts: AccountsService, @InjectQueue('quota') private quotaQueue: Queue<QuotaJob>) {
		super('quota', ms('10m'));
	}

	async execute() {
		const accounts = (await this.db.account.findMany({
			where: { locked: false, active: true },
			include: { domains: true, mailboxes: true },
		})).filter((account) => !account.permissions.includes(Permission.ADMINISTRATOR));

		for (const account of accounts) {
			const job = await this.quotaQueue.add({
				domains: account.domains.map((domain) => domain.name),
				mailboxAddresses: account.mailboxes.map((mailbox) => mailbox.address),
			});

			job.finished().then(async (usedSpace: number) => {
				if (usedSpace > this.quota) await this.accounts.lock(account, 'SYSTEM', `Account exceeded maximum storage quota (${convertSize(this.quota, 'GB')}).`);
			});
		}
	}
}
