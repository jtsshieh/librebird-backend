import { Module } from '@nestjs/common';
import { AccountsModule } from './accounts/accounts.module';
import { AuthModule } from './auth/auth.module';
import { InfractionsModule } from './infractions/infractions.module';

@Module({
	imports: [
		AccountsModule,
		AuthModule,
		InfractionsModule,
	],
})
export class ApiModule { }
