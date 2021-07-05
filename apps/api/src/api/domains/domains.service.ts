import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '@librebird/prisma';
import ms from 'ms.macro';
import { ClientProxy } from '@nestjs/microservices';
import { Account, Prisma } from '@prisma/client';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { DKIMJob, DkimQueue } from '@librebird/queues';
import { dnsVerificationPrefix } from './domains.constants';
import { GetAllDomainsDto } from './dto/get-all-domains.dto';
import { BotService, LogUnverifiedDomain, LogVerifiedDomain } from '@librebird/bot-service';

@Injectable()
export class DomainsService {
	constructor(private db: PrismaService,
		@InjectQueue(DkimQueue) private dkimQueue: Queue<DKIMJob>,
		@Inject(BotService) private bot: ClientProxy) { }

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

		this.bot.emit<LogUnverifiedDomain>(
			'log-unverified-domain',
			{ name: domain.name, owner: owner, added: domain.added },
		);

		return { verificationString: dnsVerificationPrefix + domain.verificationString };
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

		this.bot.emit<LogVerifiedDomain>(
			'log-verified-domain',
			{ name: domain.name, owner: domain.owner, created: domain.createdAt },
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
		return this.db.unverifiedDomain.deleteMany({ where: { added: { lt: new Date(Date.now() - ms('72 hours')) } } });
	}
}
