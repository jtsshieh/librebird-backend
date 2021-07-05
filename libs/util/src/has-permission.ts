import { Account, Permission } from '@prisma/client';

export function hasPermission(user: Account, permissions: Permission[]) {
	return user.permissions.some((permission) => permissions.includes(permission));
}
