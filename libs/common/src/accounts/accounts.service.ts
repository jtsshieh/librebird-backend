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

import { Injectable, ForbiddenException, Inject, forwardRef } from '@nestjs/common';
import { Action, Account } from '@prisma/client';
import { rmdir, unlink } from 'fs/promises';
import { Queue } from 'bull';
import { InfractionsService } from '../infractions/infractions.service';
import { InjectQueue } from '@nestjs/bull';
import { PrismaService } from '@librebird/prisma';
import { DKIMJob, DkimQueue } from '@librebird/queues';

@Injectable()
export class AccountsService {
	constructor(
		private readonly db: PrismaService,
		@InjectQueue(DkimQueue) private readonly dkimQueue: Queue<DKIMJob>,
		@Inject(forwardRef(() => InfractionsService)) private readonly infractions: InfractionsService) { }

	async find(query: string, active = true) {
		const account = await this.db.account.findFirst({ where: { OR: [{ id: query }, { discordId: query }, { username: query }] }, include: { security: true } });
		if (active && account?.security) return account;
		return null;
	}

	async create(username: string, discordId: string, email: string, pin: string, ip: string) {
		const existingAccount = await this.db.account.findFirst({
			where: { OR: [{ discordId }, { username }, { email }] },
			include: { security: true },
		});
		if (existingAccount?.security) {
			if (existingAccount.security.suspended) throw new ForbiddenException('An account linked to this Discord account or email address was suspended.');
			throw new ForbiddenException('An account linked to this Discord account or email address already exists.');
		}

		if (username.toUpperCase() === 'SYSTEM') throw new ForbiddenException('You cannot create an account with this name.');

		const account = await this.db.account.upsert({
			create: {
				discordId,
				email,
				createdAt: new Date(),
				username,
				permissions: [],
				security: {
					create: {
						pin,
						ipAddresses: [ip],
						lastLogin: new Date(),
						revokedBearerTokens: [],
					},
				},
			},
			update: {
				security: {
					create: {
						pin,
						ipAddresses: [ip],
						lastLogin: new Date(),
						revokedBearerTokens: [],
					},
				},
			},
			where: { discordId },
		});

		await this.infractions.create(account, 'SYSTEM', Action.CREATE);

		return account;
	}

	async delete(account: Account, mod: Account | string, reason?: string) {
		const security = await this.db.security.findFirst({ where: { accountId: account.id } });
		if (!security) throw new ForbiddenException('This account is not active.');

		const infraction = await this.infractions.create(account, mod, Action.DELETE, reason);

		await this.db.security.delete({ where: { accountId: account.id } });

		const domains = await this.db.domain.findMany({ where: { ownerId: account.id } });
		for (const domain of domains) {
			await this.db.domainAlias.deleteMany({ where: { target: domain.name } });
			await rmdir(`/var/vmail/${domain.name}`);
			await this.dkimQueue.add('delete', { domain: domain.name });
		}

		const mailboxes = await this.db.mailbox.findMany({ where: { ownerId: account.id } });
		for (const mailbox of mailboxes) {
			await this.db.mailboxAlias.deleteMany({ where: { target: mailbox.address } });
			await unlink(`/var/mail/${mailbox.address}`);
		}

		await this.db.domain.deleteMany({ where: { ownerId: account.id } });
		await this.db.mailbox.deleteMany({ where: { ownerId: account.id } });

		return infraction;
	}

	async lock(account: Account, mod: Account | string, reason: string, freeze = false, duration?: number) {
		if (account.locked) throw new ForbiddenException('This account is already locked.');
		const infraction = await this.infractions.create(account, mod, freeze ? Action.FREEZE : Action.LOCK, reason, duration);

		await this.db.account.update({ where: { id: account.id }, data: { locked: true } });
		await this.db.mailbox.updateMany({ where: { ownerId: account.id }, data: { active: false } });
		await this.db.domain.updateMany({ where: { ownerId: account.id }, data: { active: false } });
		if (freeze) {
			const domains = await this.db.domain.findMany({ where: { ownerId: account.id } });
			for (const domain of domains) {
				await this.db.mailboxAlias.updateMany({ where: { target: domain.name }, data: { active: false } });
				await this.db.domainAlias.updateMany({ where: { target: domain.name }, data: { active: false } });
			}
		}

		return infraction;
	}

	async unlock(account: Account, mod: Account | string, reason: string) {
		if (!account.locked) throw new ForbiddenException('This account is not locked.');

		const infraction = await this.infractions.create(account, mod, Action.UNLOCK, reason);

		await this.db.account.update({ where: { id: account.id }, data: { locked: false } });
		await this.db.mailbox.updateMany({ where: { ownerId: account.id }, data: { active: true } });
		await this.db.domain.updateMany({ where: { ownerId: account.id }, data: { active: true } });
		const domains = await this.db.domain.findMany({ where: { ownerId: account.id } });
		for (const domain of domains) {
			await this.db.mailboxAlias.updateMany({ where: { target: domain.name }, data: { active: true } });
			await this.db.domainAlias.updateMany({ where: { target: domain.name }, data: { active: true } });
		}

		return infraction;
	}

	async resolve(account: Account | string) {
		if (typeof account === 'string') return await this.find(account);
		return account;
	}
}
