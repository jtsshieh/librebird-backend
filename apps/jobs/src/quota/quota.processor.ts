import { Job } from 'bull';
import { stat } from 'fs/promises';
import { Process, Processor } from '@nestjs/bull';
import { QuotaJob, QuotaToken } from '@librebird/queues';

@Processor(QuotaToken)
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
