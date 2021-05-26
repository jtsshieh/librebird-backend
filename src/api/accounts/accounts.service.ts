import { HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { BotService } from '../../bot/bot.service';
import { Permission, InfractionType, Account } from '@prisma/client';
import { EmbedOptions } from 'eris';
import ms from 'ms';
import { GenericException } from 'src/exceptions/generic.exception';
import { rmdir, unlink } from 'fs/promises';
import { Queue } from 'bull';
import { DKIMJob, DKIMJobAction } from 'src/queues/dkim/dkim-job.interface';
import { DKIMService } from 'src/queues/dkim/dkim.service';

@Injectable()
export class AccountsService {
	private dkimQueue: Queue<DKIMJob>;

	constructor(private db: PrismaService, private bot: BotService, dkimService: DKIMService) {
		this.dkimQueue = dkimService.queue;
	}

	async create(username: string, discordId: string, email: string) {
		let account = await this.db.account.findFirst({ where: { OR: [{ email }, { discordId }] } });
		if (account.banned) throw new GenericException('An account linked to this Discord account or email address is banned.', HttpStatus.FORBIDDEN);
		if (account.active) throw new GenericException('An account linked to this Discord account or email address already exists.', HttpStatus.FORBIDDEN);
		if (username.toUpperCase() === 'SYSTEM') throw new GenericException('You cannot create an account with this name.', HttpStatus.FORBIDDEN);

		account = await this.db.account.upsert({
			create: {
				discordId,
				email,
				pin: this.generatePIN(),
				createdAt: new Date(),
				username,
			},
			update: { active: true, pin: this.generatePIN() },
			where: { discordId },
		});
		await this.moderate(account, 'SYSTEM', InfractionType.CREATE);

		return account;
	}

	async delete(account: Account, mod: Account | string, reason?: string) {
		const infraction = await this.moderate(account, mod, InfractionType.DELETE, reason);

		await this.db.account.update({ where: { id: account.id }, data: { active: false } });

		const domains = await this.db.domain.findMany({ where: { ownerId: account.id } });
		for (const domain of domains) {
			await this.db.domainAlias.deleteMany({ where: { target: domain.name } });
			await rmdir(`/var/vmail/${domain.name}`);
			this.dkimQueue.add({ action: DKIMJobAction.Delete, domain: domain.name });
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
		const infraction = await this.moderate(account, mod, freeze ? InfractionType.FREEZE : InfractionType.LOCK, reason, duration);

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

	async unlock(account: Account, mod: Account | string, reason: string, duration?: number) {
		const infraction = await this.moderate(account, mod, InfractionType.UNLOCK, reason, duration);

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

	async moderate(
		account: Account | string,
		mod: Account | string,
		type: InfractionType,
		reason?: string,
		duration?: number,
	) {
		if (typeof account === 'string') account = await this.db.account.findFirst({ where: { OR: [{ username: account }, { id: account }, { email: account }] } });
		if (!account || Array.isArray(account) || typeof account !== 'object') throw new Error('Unable to resolve supplied account.');
		if (typeof mod === 'string') mod = await this.db.account.findFirst({ where: { OR: [{ username: mod }, { id: mod }, { email: mod }] } });
		if (!mod || Array.isArray(mod) || typeof mod !== 'object') throw new Error('Unable to resolve supplied moderator.');

		if (account.permissions.includes(Permission.ADMINISTRATOR) && mod.username !== 'SYSTEM') throw new GenericException('You cannot warn administrator accounts.', HttpStatus.FORBIDDEN);
		if (([InfractionType.LOCK, InfractionType.FREEZE] as string[]).includes(type) && account.locked) throw new GenericException('This account is already locked.', HttpStatus.FORBIDDEN);

		let title: string, colour: number;
		switch (type) {
			case InfractionType.GENERIC:
				title = 'Account | Generic Notification';
				colour = 0xe9e9e9;
				break;

			case InfractionType.LOCK:
				if (account.locked) throw new GenericException('This account is already locked.', HttpStatus.FORBIDDEN);
				if (duration < ms('12h')) throw new GenericException('You may not lock accounts for under the duration of 12 hours.', HttpStatus.FORBIDDEN);
				title = 'Account Infraction | Lock';
				colour = 0xff473c;
				break;

			case InfractionType.FREEZE:
				title = 'Account Infraction | Freeze';
				colour = 0xdcf3ff;
				break;

			case InfractionType.UNLOCK:
				if (!account.locked) throw new GenericException('This account is not locked.', HttpStatus.FORBIDDEN);
				title = 'Account Reclaim | Unlock';
				colour = 0xb0ff00;
				break;

			case InfractionType.CREATE:
				if (account.active) throw new GenericException('This account is already active.', HttpStatus.FORBIDDEN);
				title = 'Account Creation';
				colour = 0x2ecc71;
				break;

			case InfractionType.DELETE:
				if (!account.active) throw new GenericException('This account is not active.', HttpStatus.FORBIDDEN);
				title = 'Account Termination';
				colour = 0xff2e31;
				break;

			case InfractionType.WARN:
				if (!reason) throw new GenericException('You must include a reason when warning accounts.', HttpStatus.FORBIDDEN);
				title = 'Account Infraction | Warning';
				colour = 0xffd92e;
				break;

			case InfractionType.BAN:
				if (!reason) throw new GenericException('You must include a reason when banning accounts.', HttpStatus.FORBIDDEN);
				if (account.banned) throw new GenericException('This account is already banned.', HttpStatus.FORBIDDEN);
				if (duration < ms('7d')) throw new GenericException('You may not lock accounts for under the duration of 1 week.', HttpStatus.FORBIDDEN);
				title = 'Account Suspension | Ban';
				colour = 0xff0000;
				break;

			case InfractionType.UNBAN:
				if (!account.banned) throw new GenericException('This account is not banned.', HttpStatus.FORBIDDEN);
				title = 'Account Reclaim | Unban';
				colour = 0x4425ff;
				break;

			default: throw new GenericException('Please supply a valid infraction type.', HttpStatus.BAD_REQUEST);
		}
		if (duration && ([InfractionType.CREATE, InfractionType.DELETE, InfractionType.WARN, InfractionType.UNLOCK, InfractionType.UNBAN, InfractionType.GENERIC] as string[]).includes(type)) throw new GenericException('You cannot supply a duration to these types of infractions.', HttpStatus.BAD_REQUEST);

		const infraction = await this.db.infraction.create({
			data: {
				targetId: account.id,
				modId: mod.id,
				type,
				expiryDate: duration && new Date(Date.now() + duration),
				reason,
			},
		});

		const embed: EmbedOptions = {
			title,
			color: colour,
			timestamp: new Date(),
			fields: [
				{
					name: 'Account',
					value: `${account.username} (<@!${account.discordId}>)`,
					inline: true,
				},
				{
					name: 'Moderator',
					value: `${mod.username} (<@!${mod.discordId}>)`,
					inline: true,
				},
			],
			footer: { text: infraction.id },
		};
		if (duration || reason) embed.fields.push({ name: '\u200B', value: '\u200B' });
		if (duration) embed.fields.push({ name: 'Duration', value: `${ms(duration, { long: true })} (expires at ${new Date(Date.now() + duration).toUTCString()})`, inline: true });
		if (reason) embed.fields.push({ name: 'Reason', value: reason, inline: true });
		await this.bot.createMessage(this.bot.channels.actions, { embed }).catch();
		await this.bot.createDMMessage(account.discordId, { embed }).catch();

		return { infraction, account, mod };
	}

	private generatePIN() {
		return `${Math.floor(Math.random() * (999 - 100)) + 100}-${Math.floor(Math.random() * (99 - 10)) + 10}-${Math.floor(Math.random() * (9999 - 1000)) + 1000}`;
	}
}
