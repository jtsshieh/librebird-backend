import { Job } from 'bull';
import { QuotaJob } from './quota-job.interface';
import { stat } from 'fs/promises';

export default async function (job: Job<QuotaJob>) {
	let usedSpace = 0;

	for (const domain of job.data.domains) {
		const domainStats = await stat(`/var/vmail/${domain}`);
		usedSpace += domainStats.size;
	}

	for (const mailbox of job.data.mailboxAddresses) {
		const mailboxStats = await stat(`/var/mail/${mailbox}`);
		usedSpace += mailboxStats.size;
	}

	return usedSpace;
}
