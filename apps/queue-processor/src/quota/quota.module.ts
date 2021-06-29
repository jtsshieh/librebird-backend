import { Module } from '@nestjs/common';
import { QuotaProcessor } from './quota.processor';
import { QuotaQueueModule } from '@librebird/queues';

@Module({
	providers: [QuotaProcessor],
	imports: [QuotaQueueModule],
})
export class QuotaModule { }
