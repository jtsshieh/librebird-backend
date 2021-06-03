import { Permission, PrismaClient } from '.prisma/client';
const db = new PrismaClient();

export const seed = async () => {
	const sysAcc = await db.account.upsert({
		update: {},
		create: {
			discordId: '000000000000000000',
			permissions: [Permission.ADMINISTRATOR],
			pin: '000-00-0000',
			username: 'SYSTEM',
		},
		where: { username: 'SYSTEM' },
	});

	console.log('System Account: ', sysAcc);

	process.exit(0);
};

seed();
