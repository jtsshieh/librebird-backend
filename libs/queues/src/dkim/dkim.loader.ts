import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { DkimQueue } from './dkim.token';

@Module({
	imports: [BullModule.registerQueue({ name: DkimQueue })],
	exports: [BullModule],
})
export class DkimQueueLoader { }
