import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { DKIMProcessor } from './dkim.processor';

@Module({
	imports: [BullModule.registerQueue({ name: 'dkim' })],
	providers: [DKIMProcessor],
	exports: [BullModule],
})
export class DKIMModule { }
