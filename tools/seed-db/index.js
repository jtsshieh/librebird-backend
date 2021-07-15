/* This file is a part of Librebird.
 *
 * Copyright (C) 2021 Rahul Kissoon <weeb_hiroyuki@outlook.com>, Justin Shieh <jtsshieh@outlook.com>
 *
 * Librebird is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * Librebird is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS for a particular purpose.  See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * with Librebird.  If not, see <https://www.gnu.org/licenses/>.
 */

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
