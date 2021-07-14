import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '@librebird/prisma';
import ms from 'ms.macro';
import { ClientProxy } from '@nestjs/microservices';
import { Account, Prisma } from '@prisma/client';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { dnsVerificationPrefix } from './domains.constants';
import { GetAllDomainsDto } from './dto/get-all-domains.dto';
import { Domain } from '@librebird/logging';
import { BotToken } from '@librebird/microservices';
import { DKIMJob, DkimQueue } from '@librebird/queues';

@Injectable()
export class DomainsService {
	constructor(
		private readonly db: PrismaService,
		@InjectQueue(DkimQueue) private readonly dkimQueue: Queue<DKIMJob>,
		@Inject(BotToken) private readonly bot: ClientProxy,
	) { }

	getAll(options?: GetAllDomainsDto) {
		return this.db.domain.findMany({ where: { ownerId: options?.owner } });
	}

	getByName(name: string) {
		return this.db.domain.findUnique({ where: { name } });
	}

	getUnverifiedDomains() {
		return this.db.unverifiedDomain.findMany();
	}

	async addToApprovalQueue(domainName: string, owner: Account) {
		const existingDomain = await this.db.domain.findUnique({ where: { name: domainName } });
		if (existingDomain) throw new BadRequestException('The specified domain already exists');

		let domain;
		try {
			domain = await this.db.unverifiedDomain.create({
				data: {
					name: domainName,
					ownerId: owner.id,
				},
			});
		} catch (error) {
			if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') throw new BadRequestException('The specified domain already exists');
			else throw error;
		}

		this.bot.emit<void, Domain.Queueing>(
			{ route: 'domain', event: 'queueing' },
			{
				name: domain.name,
				account: owner,
				queuedAt: domain.queuedAt,
			},
		);

		return { verificationString: dnsVerificationPrefix + domain.key };
	}

	async verify(domainName: string) {
		const unverifiedDomain = await this.db.unverifiedDomain.delete({ where: { name: domainName } });

		const domain = await this.db.domain.create({
			data: {
				name: unverifiedDomain.name,
				ownerId: unverifiedDomain.ownerId,
			},
			include: { owner: true },
		});

		// To-Do generate DKIM stuff
		this.bot.emit<void, Domain.Binding>(
			{ route: 'domain', event: 'binding' },
			{
				name: domain.name,
				account: domain.owner,
				boundAt: domain.createdAt,
				dkimKey: '',
			},
		);

		await this.dkimQueue.add('create', { domain: domain.name });
	}

	updateOwner(domainName: string, newOwnerId: string) {
		return this.db.domain.updateMany({
			where: { name: domainName },
			data: { ownerId: newOwnerId },
		});
	}

	lock(domains: string[] | string) {
		return this.db.domain.updateMany({
			where: Array.isArray(domains)
				? { OR: domains.map((domain) => ({ name: domain })) }
				: { name: domains },
			data: { active: false },
		});
	}

	unlock(domains: string[] | string) {
		return this.db.domain.updateMany({
			where: Array.isArray(domains)
				? { OR: domains.map((domain) => ({ name: domain })) }
				: { name: domains },
			data: { active: true },
		});
	}

	delete(domainName: string) {
		return this.db.domain.delete({ where: { name: domainName } });
	}

	removeExpiredUnverifiedDomains() {
		return this.db.unverifiedDomain.deleteMany({ where: { queuedAt: { lt: new Date(Date.now() - ms('72 hours')) } } });
	}
}
