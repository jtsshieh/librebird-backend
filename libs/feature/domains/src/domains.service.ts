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

import { BadRequestException, Injectable } from '@nestjs/common';
import ms from 'ms.macro';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { DNS_VERIFICATION_PREFIX } from './domains.constants';
import { GetAllDomainsDto } from './dto/get-all-domains.dto';
import { DKIMJob, DkimQueue } from '@librebird/queues';
import { InjectRepository } from '@mikro-orm/nestjs';
import { Account, Domain } from '@librebird/database';

@Injectable()
export class DomainsService {
	constructor(
		@InjectRepository(Domain) private readonly domainRepository: Domain.Repository,
		@InjectQueue(DkimQueue) private readonly dkimQueue: Queue<DKIMJob>,
	) { }

	findAll(options?: GetAllDomainsDto) {
		return this.domainRepository.find( { owner: options?.owner } );
	}

	async addToApprovalQueue(domainName: string, owner: Account) {
		const existingDomain = await this.domainRepository.findByName(domainName, [DomainState.Active, DomainState.Locked, DomainState.Unverified]);
		if (existingDomain) throw new BadRequestException('The specified domain already exists');

		const domain = new Domain(domainName, owner);

		await this.domainRepository.persistAndFlush(domain);

		return { verificationString: DNS_VERIFICATION_PREFIX + domain.key };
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
