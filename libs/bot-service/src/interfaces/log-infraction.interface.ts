import { Account, Infraction } from '@prisma/client';

export interface LogInfraction {
	target: Account;
	mod: Account;
	infraction: Infraction;
	reason?: string;
	expiration?: number;
}
