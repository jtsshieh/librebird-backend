import { Account, Infraction, Action } from '@prisma/client';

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
