import { Account } from '@prisma/client';

export interface LogVerifiedDomain {
	name: string;
	owner: Account;
	created: Date;
}
