import { Permission, PrismaClient } from '.prisma/client';

(async () => {
	const db = new PrismaClient();

	await db.account.upsert({
		update: {},
		create: {
			discordId: '000000000000000000',
			permissions: [Permission.ADMINISTRATOR],
			pin: '000-00-0000',
			username: 'SYSTEM',
		},
		where: { username: 'SYSTEM' },
	});
	await db.$disconnect();
})();
