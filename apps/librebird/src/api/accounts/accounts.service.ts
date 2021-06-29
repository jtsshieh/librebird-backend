import { Injectable, ForbiddenException, Inject, forwardRef } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { InfractionType, Account } from '@prisma/client';
import { rmdir, unlink } from 'fs/promises';
import { Queue } from 'bull';
import { InfractionsService } from '../infractions/infractions.service';
import { InjectQueue } from '@nestjs/bull';
import { DKIMJob } from '../../queues/dkim/dkim-job.interface';

@Injectable()
export class AccountsService {
	constructor(private readonly db: PrismaService, @InjectQueue('dkim') private readonly dkimQueue: Queue<DKIMJob>, @Inject(forwardRef(() => InfractionsService)) private readonly infractions: InfractionsService) { }

	find(query: string, active = true) {
		return this.db.account.findFirst({ where: { OR: [{ id: query }, { discordId: query }, { username: query }], active } });
	}

	async create(username: string, discordId: string, email: string, ip: string) {
		const existingAccount = await this.db.account.findFirst({ where: { OR: [{ email }, { discordId }] } });
		if (existingAccount) {
			if (existingAccount.banned) throw new ForbiddenException('An account linked to this Discord account or email address is banned.');
			if (existingAccount.active) throw new ForbiddenException('An account linked to this Discord account or email address already exists.');
		}
		if (username.toUpperCase() === 'SYSTEM') throw new ForbiddenException('You cannot create an account with this name.');

		const account = await this.db.account.upsert({
			create: {
				discordId,
				email,
				pin: this.generatePIN(),
				createdAt: new Date(),
				username,
				ip,
			},
			update: { active: true, pin: this.generatePIN() },
			where: { discordId },
		});
		await this.infractions.create(account, 'SYSTEM', InfractionType.CREATE);

		return account;
	}

	async delete(account: Account, mod: Account | string, reason?: string) {
		if (!account.active) throw new ForbiddenException('This account is not active.');

		const infraction = await this.infractions.create(account, mod, InfractionType.DELETE, reason);

		await this.db.account.update({ where: { id: account.id }, data: { active: false } });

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
		const infraction = await this.infractions.create(account, mod, freeze ? InfractionType.FREEZE : InfractionType.LOCK, reason, duration);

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

		const infraction = await this.infractions.create(account, mod, InfractionType.UNLOCK, reason);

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

	private generatePIN() {
		return `${Math.floor(Math.random() * (9e2 - 1e2)) + 1e2}-${Math.floor(Math.random() * (99 - 10)) + 10}-${Math.floor(Math.random() * (9e3 - 1e3)) + 1e3}`;
	}
}
