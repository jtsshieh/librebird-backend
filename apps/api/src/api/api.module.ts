import { Module } from '@nestjs/common';
import { AccountsModule } from './accounts/accounts.module';
import { AuthModule } from './auth/auth.module';
import { InfractionsModule } from './infractions/infractions.module';
import { DomainsModule } from './domains/domains.module';

@Module({
	imports: [
		AccountsModule,
		AuthModule,
		InfractionsModule,
		DomainsModule,
	],
})
export class ApiModule { }
