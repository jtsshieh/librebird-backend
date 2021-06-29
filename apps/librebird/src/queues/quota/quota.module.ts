import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { AccountsModule } from '../../api/accounts/accounts.module';
import { QuotaInterval } from './quota.interval';
import { BullModule } from '@nestjs/bull';
import { QuotaProcessor } from './quota.processor';

@Module({
	providers: [QuotaInterval, QuotaProcessor],
	imports: [
		PrismaModule,
		AccountsModule,
		BullModule.registerQueue({ name: 'quota' }),
	],
})
export class QuotaModule { }
