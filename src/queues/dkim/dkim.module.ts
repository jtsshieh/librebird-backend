import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { join } from 'path';

@Module({
	imports: [
		BullModule.registerQueue({
			name: 'dkim',
			processors: [join(__dirname, 'dkim.processor.js')],
		},
		),
	],
})
export class DKIMModule { }
