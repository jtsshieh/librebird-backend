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
			permissions: [Permission.ADMINISTRATOR],
			email,

			security: {
				create: {
					pin: '0',
					ipAddresses: ['127.0.0.0'],
					lastLogin: new Date(),
					revokedBearerTokens: [],
				},
			},
		},
		update: {
			discordId: botId,

			security: {
				create: {
					pin: '0',
					ipAddresses: ['127.0.0.0'],
					lastLogin: new Date(),
					revokedBearerTokens: [],
				},
			},
		},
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
