import { Module } from '@nestjs/common';
import { InfractionsModule } from '../api/infractions/infractions.module';
import { ExpireInterval } from './expire.interval';
import { MembersInterval } from './members.interval';
import { PrismaModule } from '@librebird/prisma';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AccountsModule } from '../api/accounts/accounts.module';
import { QuotaQueueLoader } from '@librebird/queues';
import { QuotaInterval } from './quota.interval';
import { DomainsModule } from '../api/domains/domains.module';
import { ApprovalQueue } from './approval-queue.interval';
import { DeactivateDomainInterval } from './deactivate-domain.interval';

@Module({
	imports: [
		PrismaModule,
		AccountsModule,
		InfractionsModule,
		ClientsModule.register([{ name: 'BOT_SERVICE', transport: Transport.TCP }]),
		QuotaQueueLoader,
		DomainsModule,
	],
	providers: [MembersInterval, ExpireInterval, QuotaInterval, ApprovalQueue, DeactivateDomainInterval],
})
export class Intervals { }
