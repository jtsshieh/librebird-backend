import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { UtilModule } from '../../util/util.module';
import { DKIMProcessor } from './dkim.processor';

@Module({
	imports: [
		BullModule.registerQueue({ name: 'dkim' }),
		UtilModule,
	],
	providers: [DKIMProcessor],
	exports: [BullModule],
})
export class DKIMModule { }
