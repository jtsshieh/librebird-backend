import { Job } from 'bull';
import { stat } from 'fs/promises';
import { Process, Processor } from '@nestjs/bull';
import { QuotaJob, QuotaQueue } from '@librebird/queues';
import { Logger } from '@nestjs/common';

@Processor(QuotaQueue)
export class QuotaProcessor {
	private logger = new Logger(QuotaProcessor.name);

	@Process()
	async process(job: Job<QuotaJob>) {
		this.logger.debug(`Processing job ${job.id}.`);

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
