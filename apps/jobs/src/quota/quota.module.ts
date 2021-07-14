import { Module } from '@nestjs/common';
import { QuotaProcessor } from './quota.processor';
import { QuotaQueueLoader } from '@librebird/queues';

@Module({
	providers: [QuotaProcessor],
	imports: [QuotaQueueLoader],
})
export class QuotaQueue { }
