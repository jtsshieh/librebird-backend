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

import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';
import { Util } from '@librebird/util';
import { chown, mkdir, readFile, rmdir, writeFile } from 'fs/promises';
import { DKIMJob, DkimQueue } from '@librebird/queues';

@Processor(DkimQueue)
export class DKIMProcessor {
	@Process('create')
	async create(job: Job<DKIMJob>) {
		const { domain } = job.data;

		await mkdir(`/etc/opendkim/keys/${domain}`);
		await chown('/etc/opendkim/keys', 112, 119);
		await Util.exec(`opendkim-genkey -b 2048 -d ${domain} -D /etc/opendkim/keys/${domain} -s dkim -v`);

		let { trustedHosts, signingTable, keyTable } = await this.getStaticFiles();
		trustedHosts += `\n${domain}`;
		signingTable += `\n*@${domain} dkim._domainkey.${domain}`;
		keyTable += `\ndkim._domainkey.${domain} ${domain}:dkim:/etc/opendkim/keys/${domain}/dkim.private`;

		await this.updateStaticFiles(trustedHosts, signingTable, keyTable);
		await this.reloadOpenDkim();
	}

	@Process('delete')
	async delete(job: Job<DKIMJob>) {
		const { domain } = job.data;

		await rmdir(`/etc/opendkim/keys/${domain}`);

		let { trustedHosts, signingTable, keyTable } = await this.getStaticFiles();
		trustedHosts = trustedHosts.replace(`\n${domain}`, '');
		signingTable = signingTable.replace(`\n*@${domain} dkim._domainkey.${domain}`, '');
		keyTable = keyTable.replace(`._domainkey.${domain} ${domain}:dkim:/etc/opendkim/keys/${domain}/dkim.private`, '');
		await this.updateStaticFiles(trustedHosts, signingTable, keyTable);

		await this.reloadOpenDkim();
	}

	private async getStaticFiles() {
		const trustedHosts = await readFile('/etc/opendkim/trusted.hosts', 'utf8');
		const signingTable = await readFile('/etc/opendkim/signing.table', 'utf8');
		const keyTable = await readFile('/etc/opendkim/key.table', 'utf8');

		return { trustedHosts, signingTable, keyTable };
	}

	private async updateStaticFiles(trustedHosts: string, signingTable: string, keyTable: string) {
		await writeFile('/etc/opendkim/trusted.hosts', trustedHosts);
		await writeFile('/etc/opendkim/signing.table', signingTable);
		await writeFile('/etc/opendkim/key.table', keyTable);
	}

	private async reloadOpenDkim() {
		await Util.exec('pkill -SIGUSR1 opendkim');
	}
}
