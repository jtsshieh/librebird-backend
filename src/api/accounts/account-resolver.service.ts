import { Injectable } from '@nestjs/common';
import { Account } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AccountResolverService {
	constructor(private db: PrismaService) { }

	async resolve(account: Account | string): Promise<Account | false> {
		if (typeof account === 'string') return await this.db.account.findFirst({ where: { OR: [{ username: account }, { id: account }, { email: account }] } });
		if (!account || Array.isArray(account) || typeof account !== 'object') return false;
		return account;
	}
}
