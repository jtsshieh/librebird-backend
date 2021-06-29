import { Module } from '@nestjs/common';
import { AccountsModule } from '../../api/accounts/accounts.module';
import { QuotaInterval } from './quota.interval';
import { BullModule } from '@nestjs/bull';
import { QuotaProcessor } from './quota.processor';
import { PrismaModule } from '@librebird/prisma';

@Module({
	providers: [QuotaInterval, QuotaProcessor],
	imports: [
		PrismaModule,
		AccountsModule,
		BullModule.registerQueue({ name: 'quota' }),
	],
})
export class QuotaModule { }
