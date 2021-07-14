const { Permission, PrismaClient } = require('@prisma/client');
const { isEmail, isNumberString } = require('class-validator');
const signale = require('signale');

const [,,botId, email] = process.argv;

const db = new PrismaClient();

async function seed() {
	signale.debug('Seeding database...');
	if (!isNumberString(botId)) throw new TypeError(`${botId} is not a valid Discord ID`);
	if (!isEmail(email)) throw new TypeError(`${email} is not a valid email address`);
	await db.account.upsert({
		create: {
			username: 'SYSTEM',
			discordId: botId,
			pin: '000-00-0000',
			permissions: [Permission.ADMINISTRATOR],
			email,
			ip: '127.0.0.1',
			active: true,
		},
		update: { discordId: botId, active: true },
		where: { username: 'SYSTEM' },
	});
}

(async () => {
	try {
		const startedAt = Date.now();
		await seed();
		signale.success(`Successfully seeded database in ${Date.now() - startedAt} ms`);
		process.exit();
	} catch (error) {
		signale.error(error);
		process.exit(1);
	}
})();
