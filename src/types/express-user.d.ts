import { Account } from '@prisma/client';

declare global {
	namespace Express {
		/* eslint-disable @typescript-eslint/no-empty-interface */
		interface User extends Account { }
	}
}
