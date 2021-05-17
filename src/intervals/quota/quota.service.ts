import { Permission } from '.prisma/client';
import { Injectable } from '@nestjs/common';
import ms from 'ms';
import { PrismaService } from 'src/prisma/prisma.service';
import { Interval } from '../interval';
import { stat } from 'fs/promises';
import { ConfigService } from '@nestjs/config';
import { AccountsService } from 'src/api/accounts/accounts.service';
import convertSize from 'convert-size';

@Injectable()
export class QuotaService extends Interval {
  private quota = <number>(this.config.get('quota')) || 10000000000;

  constructor(private db: PrismaService, private config: ConfigService, private accounts: AccountsService) {
    super('quota', ms('10m'));
  }

  async execute() {
    const accounts = (await this.db.account.findMany({
      where: { locked: false, active: true },
      include: { domains: true, mailboxes: true },
    })).filter((account) => !account.permissions.includes(Permission.ADMINISTRATOR));

    for (const account of accounts) {
      let usedSpace = 0;

      for (const domain of account.domains) {
        const domainStats = await stat(`/var/vmail/${domain.name}`);
        usedSpace += domainStats.size;
      }

      for (const mailbox of account.mailboxes) {
        const mailboxStats = await stat(`/var/mail/${mailbox.address}`);
        usedSpace += mailboxStats.size;
      }

      if (usedSpace > this.quota) await this.accounts.lock(account.id, 'SYSTEM', `Account exceeded maximum storage quota (${convertSize(this.quota, 'GB')}).`);
    }
  }
}
