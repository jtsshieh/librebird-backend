import { Injectable } from '@nestjs/common';
import { PrismaService } from '@librebird/prisma';
import ms from 'ms.macro';
import { Client, ClientProxy, Transport } from '@nestjs/microservices';
import { Account } from '@prisma/client';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { DKIMJob } from '@librebird/queues';

@Injectable()
export class DomainsService {
	@Client({ transport: Transport.TCP })
	bot: ClientProxy;

	constructor(private db: PrismaService, @InjectQueue('dkim') private dkimQueue: Queue<DKIMJob>) { }


	async addToApprovalQueue(domainName: string, owner: Account) {
		const domain = await this.db.unverifiedDomain.create({
			data: {
				name: domainName,
				ownerId: owner.id,
			},
		});

		this.bot.emit('log_unverified_domain', { name: domain.name, owner: owner, added: domain.added });

		return { verificationString: domain.verificationString };
	}

	async verifyDomain(domainName: string) {
		const domain = await this.db.unverifiedDomain.delete({ where: { name: domainName } });

		await this.db.domain.create({
			data: {
				name: domain.name,
				ownerId: domain.ownerId,
			},
		});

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
