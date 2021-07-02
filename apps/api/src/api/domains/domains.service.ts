import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '@librebird/prisma';
import ms from 'ms.macro';
import { Client, ClientProxy, Transport } from '@nestjs/microservices';
import { Account } from '@prisma/client';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { DKIMJob } from '@librebird/queues';
import { dnsVerificationPrefix } from './domains.constants';
import { Prisma } from '@prisma/client';

@Injectable()
export class DomainsService {
	@Client({ transport: Transport.TCP })
	bot: ClientProxy;

	constructor(private db: PrismaService, @InjectQueue('dkim') private dkimQueue: Queue<DKIMJob>) { }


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

		this.bot.emit('log_unverified_domain', { name: domain.name, owner: owner, added: domain.added });

		return { verificationString: dnsVerificationPrefix + domain.verificationString };
	}

	async verifyDomain(domainName: string) {
		const unverifiedDomain = await this.db.unverifiedDomain.delete({ where: { name: domainName } });

		const domain = await this.db.domain.create({
			data: {
				name: unverifiedDomain.name,
				ownerId: unverifiedDomain.ownerId,
			},
			include: { owner: true },
		});

		this.bot.emit('log_verified_domain', { name: domain.name, owner: domain.owner, created: domain.createdAt });

		await this.dkimQueue.add('create', { domain: domain.name });
	}

	getAll() {
		return this.db.domain.findMany();
	}

	deactivateDomains(domains: string[]) {
		return this.db.domain.updateMany({
			where: { OR: domains.map((domain) => ({ name: domain })) },
			data: { active: false },
		});
	}

	getUnverifiedDomains() {
		return this.db.unverifiedDomain.findMany();
	}

	removeExpiredUnverifiedDomains() {
		return this.db.unverifiedDomain.deleteMany({ where: { added: { lt: new Date(Date.now() - ms('72 hours')) } } });
	}
}
