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

import { Injectable } from '@nestjs/common';
import { Interval } from './interval.base';
import ms from 'ms.macro';
import { DomainsService } from '../api/domains/domains.service';
import { promises } from 'dns';
import { dnsVerificationPrefix } from '../api/domains/domains.constants';

const { resolveTxt, resolveMx } = promises;

@Injectable()
export class ApprovalQueue extends Interval {
	constructor(private readonly domains: DomainsService) {
		super(ApprovalQueue.name, ms('5m'));
	}

	async execute() {
		await this.domains.removeExpiredUnverifiedDomains();

		const domains = await this.domains.getUnverifiedDomains();
		for (const domain of domains) {
			try {
				const txtRecords = await resolveTxt(domain.name);
				const mxRecords = await resolveMx(domain.name);

				const hasVerificationString = txtRecords.some((record) => record.join('') === (dnsVerificationPrefix + domain.key));
				const hasMxRecord = mxRecords.some((record) => record.exchange === 'cloud.rubellite.ml');

				if (hasVerificationString && hasMxRecord) await this.domains.verify(domain.name);
				// eslint-disable-next-line no-empty
			} catch { }
		}
	}
}
