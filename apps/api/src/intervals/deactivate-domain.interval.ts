import { Injectable } from '@nestjs/common';
import { Interval } from './interval.base';
import ms from 'ms.macro';
import { DomainsService } from '../api/domains/domains.service';
import { promises } from 'dns';

const { resolveMx } = promises;
@Injectable()
export class DeactivateDomainInterval extends Interval {
	constructor(private readonly domains: DomainsService) {
		super(DeactivateDomainInterval.name, ms('1h'));
	}

	async execute() {
		const domains = await this.domains.getAll();
		const toDeactivate = [];

		for (const domain of domains) {
			const mxRecords = await resolveMx(domain.name);
			const hasMxRecord = mxRecords.some((record) => record.exchange === 'cloud.rubellite.ml');

			if (!hasMxRecord) toDeactivate.push(domain.name);
		}

		await this.domains.deactivateDomains(toDeactivate);
	}
}
