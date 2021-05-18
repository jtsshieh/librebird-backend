import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { AccountsModule } from '../../api/accounts/accounts.module';
import { QuotaInterval } from './quota.interval';
import { BullModule } from '@nestjs/bull';
import { join } from 'path';

@Module({
	providers: [QuotaInterval],
	imports: [
		PrismaModule,
		AccountsModule,
		BullModule.registerQueue({
			name: 'quota',
			processors: [join(__dirname, 'quota.processor.js')],
		}),
	],
})
export class QuotaModule { }
