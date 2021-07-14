import { Account } from '@prisma/client';

// eslint-disable-next-line @typescript-eslint/no-namespace
export namespace Domain {
	export interface Base {
		name: string;
		account: Account;
	}

	export interface Queueing extends Base {
		queuedAt: Date;
	}

	export interface Binding extends Base {
		boundAt: Date;
		dkimKey: string;
	}
}
