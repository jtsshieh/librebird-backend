import { Module } from '@nestjs/common';
import { DKIMProcessor } from './dkim.processor';
import { DkimQueueModule } from '@librebird/queues';

@Module({
	imports: [DkimQueueModule],
	providers: [DKIMProcessor],
})
export class DKIMQueue { }
