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
import { Interval } from '../interval.base';
import ms from 'ms.macro';
import { promises } from 'dns';
import { DomainsService } from '../../../../libs/feature/domains/src';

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

		await this.domains.lock(toDeactivate);
	}
}
