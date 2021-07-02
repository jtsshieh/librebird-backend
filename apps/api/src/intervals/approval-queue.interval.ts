import { Injectable } from '@nestjs/common';
import { Interval } from './interval.base';
import ms from 'ms.macro';
import { DomainsService } from '../api/domains/domains.service';
import { promises } from 'dns';
import { dnsVerificationPrefix } from '../api/domains/domains.constants';

const { resolveTxt, resolveMx } = promises;

@Injectable()
export class ApprovalQueueInterval extends Interval {
	constructor(private readonly domains: DomainsService) {
		super(ApprovalQueueInterval.name, ms('5m'));
	}

	async execute() {
		await this.domains.removeExpiredUnverifiedDomains();

		const domains = await this.domains.getUnverifiedDomains();
		for (const domain of domains) {
			try {
				const txtRecords = await resolveTxt(domain.name);
				const mxRecords = await resolveMx(domain.name);

				const hasVerificationString = txtRecords.some((record) => record.join('') === (dnsVerificationPrefix + domain.verificationString));
				const hasMxRecord = mxRecords.some((record) => record.exchange === 'cloud.rubellite.ml');

				if (hasVerificationString && hasMxRecord) await this.domains.verifyDomain(domain.name);
				// eslint-disable-next-line no-empty
			} catch {}
		}
	}
}
