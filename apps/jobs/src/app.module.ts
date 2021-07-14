import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { BullConfigService, AssemblyModule } from '@librebird/config';
import { QuotaModule } from './quota/quota.module';
import { DKIMQueue } from './dkim/dkim.module';

@Module({
	imports: [
		AssemblyModule,
		BullModule.forRootAsync({ useClass: BullConfigService }),
		QuotaModule,
		DKIMQueue,
	],
})
export class AppModule { }
