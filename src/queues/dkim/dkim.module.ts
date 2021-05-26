import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { join } from 'path';
import { DKIMService } from './dkim.service';

@Module({
	providers: [DKIMService],
	imports: [
		BullModule.registerQueue({
			name: 'dkim',
			processors: [join(__dirname, 'dkim.processor.js')],
		},
		),
	],
	exports: [DKIMService],
})
export class DKIMModule { }
