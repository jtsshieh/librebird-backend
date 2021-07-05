import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { QuotaQueue } from './quota-queue.token';

@Module({
	imports: [BullModule.registerQueue({ name: QuotaQueue })],
	exports: [BullModule],
})
export class QuotaQueueModule {}
