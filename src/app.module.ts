import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { config } from './config';
import { AuthModule } from './api/auth/auth.module';
import { AccountsModule } from './api/accounts/accounts.module';
import { QuotaModule } from './intervals/quota/quota.module';


@Module({
	imports: [
		AccountsModule,
		AuthModule,
		QuotaModule,
		ConfigModule.forRoot({
			isGlobal: true,
			load: [config],
		}),
	],
})
export class AppModule { }
