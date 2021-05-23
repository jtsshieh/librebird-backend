import { Job } from 'bull';
import { isFQDN } from 'class-validator';
import { chown, mkdir, readFile, rmdir, writeFile } from 'fs/promises';
import { Util } from 'src/util';
import { DKIMJob, DKIMJobAction } from './dkim-job.interface';

export default async function (job: Job<DKIMJob>) {
	const { domain, action } = job.data;
	if (!isFQDN(domain)) throw new Error('Please specify a valid domain.');

	let trustedHosts = await readFile('/etc/opendkim/trusted.hosts', { encoding: 'utf8' });
	let signingTable = await readFile('/etc/opendkim/signing.table', { encoding: 'utf8' });
	let keyTable = await readFile('/etc/opendkim/key.table', { encoding: 'utf8' });

	switch (action) {
		case DKIMJobAction.Create:
			await mkdir(`/etc/opendkim/keys/${domain}`);
			await chown('/etc/opendkim/keys', 112, 119);
			await Util.exec(`opendkim-genkey -b 2048 -d ${domain} -D /etc/opendkim/keys/${domain} -s dkim -v`);

			trustedHosts += `\n${domain}`;
			signingTable += `\n*@${domain}    dkim._domainkey.${domain}`;
			keyTable += `\ndkim._domainkey.${domain} ${domain}:dkim:/etc/opendkim/keys/${domain}/dkim.private`;
			break;

		case DKIMJobAction.Delete:
			await rmdir(`/etc/opendkim/keys/${domain}`);
			trustedHosts = trustedHosts.replace(`\n${domain}`, '');
			signingTable = signingTable.replace(`\n*@${domain}    dkim._domainkey.${domain}`, '');
			keyTable = keyTable.replace(`._domainkey.${domain} ${domain}:dkim:/etc/opendkim/keys/${domain}/dkim.private`, '');
			break;

		default: throw new TypeError('Please specify a valid DKIM action type.');
	}

	await writeFile('/etc/opendkim/trusted.hosts', trustedHosts);
	await writeFile('/etc/opendkim/signing.table', signingTable);
	await writeFile('/etc/opendkim/key.table', keyTable);
	await Util.exec('pkill -SIGUSR1 opendkim');
}
