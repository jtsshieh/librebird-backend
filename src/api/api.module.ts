import { Module } from '@nestjs/common';
import { AccountsModule } from './accounts/accounts.module';
import { AuthModule } from './auth/auth.module';
import { InfractionsModule } from './infractions/infractions.module';
import { ListsModule } from './lists/lists.module';

@Module({
	imports: [
		AccountsModule,
		AuthModule,
		InfractionsModule,
		ListsModule,
	],
})
export class ApiModule { }
