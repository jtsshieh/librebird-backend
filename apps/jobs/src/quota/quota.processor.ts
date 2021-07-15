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

import { Job } from 'bull';
import { stat } from 'fs/promises';
import { Process, Processor } from '@nestjs/bull';
import { QuotaJob, QuotaQueue } from '@librebird/queues';

@Processor(QuotaQueue)
export class QuotaProcessor {
	@Process()
	async process(job: Job<QuotaJob>) {
		let usedSpace = 0;

		for (const domain of job.data.domains) {
			const domainStats = await stat(`/var/vmail/${domain}`);
			usedSpace += domainStats.size;
		}

		for (const mailbox of job.data.mailboxes) {
			const mailboxStats = await stat(`/var/mail/${mailbox}`);
			usedSpace += mailboxStats.size;
		}

		return usedSpace;
	}
}
