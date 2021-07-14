import { Module } from '@nestjs/common';
import { DKIMProcessor } from './dkim.processor';
import { DkimQueueLoader } from '@librebird/queues';

@Module({
	imports: [DkimQueueLoader],
	providers: [DKIMProcessor],
})
export class DKIMQueue { }
