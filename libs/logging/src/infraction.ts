import { Account, Infraction, Action } from '@prisma/client';

// eslint-disable-next-line @typescript-eslint/no-namespace
export namespace Infraction {
	export interface Create {
		id: string;
		target: Account;
		mod: Account;
		action: Action;
		infraction: Infraction;
		issuedAt: Date;
		expiresAt?: Date;
		reason?: string;
	}
}
