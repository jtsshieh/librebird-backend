import { Account, Permission } from '@prisma/client';

export function hasPermission(account: Account, ...roles: Permission[]) {
	// Let administrators bypass
	if (account.permissions.includes(Permission.ADMINISTRATOR)) return true;

	if (roles.includes(Permission.ADMINISTRATOR)) return false;

	// Check that the user has all the roles provided
	if (!roles.every((role) => account.permissions.includes(role))) return false;
}
