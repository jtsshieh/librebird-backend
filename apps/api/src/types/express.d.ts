import { Account, Security } from '@prisma/client';

declare global {
	namespace Express {
		interface User extends Account {
			security: Security;
		}
	}
}
