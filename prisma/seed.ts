import { Permission, PrismaClient } from '.prisma/client';
import os from 'os';

(async () => {
	const db = new PrismaClient();

	await db.$connect();
	await db.account.upsert({
		update: {},
		create: {
			discordId: '000000000000000000',
			email: `postmaster@${os.hostname()}`,
			permissions: [Permission.ADMINISTRATOR],
			pin: '000-00-0000',
			username: 'SYSTEM',
		},
		where: { username: 'SYSTEM' },
	});
	await db.$disconnect();
})();
