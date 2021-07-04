const { Permission, PrismaClient } = require('@prisma/client');

const [,,botId] = process.argv;

const db = new PrismaClient();

async function seed() {
	console.log(`Seeding database with bot id: ${botId}`);
	await db.account.upsert({
		create: {
			username: 'SYSTEM',
			discordId: botId,
			pin: '000-00-0000',
			permissions: [Permission.ADMINISTRATOR],
			email: 'librebird-system',
			ip: '127.0.0.1',
			active: true,
		},
		update: { discordId: botId, active: true },
		where: { username: 'SYSTEM' },
	});
}
seed()
	.then(() => {
		console.log('Database seeded successfully');
		process.exit();
	})
	.catch((error) => {
		console.error('Database seeding failed with error: ', error);
		process.exit(1);
	});
