import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { config } from './config';
import { AuthModule } from './api/auth/auth.module';
import { AccountsModule } from './api/accounts/accounts.module';
import { queues } from './queues/queues.modules';
import { intervals } from './intervals/intervals.modules';
import { ListsModule } from './api/lists/lists.module';

@Module({
	imports: [
		AccountsModule,
		AuthModule,
		ListsModule,
		...queues,
		...intervals,
		ConfigModule.forRoot({
			isGlobal: true,
			load: [config],
			cache: true,
		}),
	],
})
export class AppModule { }
