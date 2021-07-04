import { Account } from '@prisma/client';

export interface LogUnverifiedDomain {
	name: string;
	owner: Account;
	added: Date;
}
