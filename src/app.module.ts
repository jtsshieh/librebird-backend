import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './api/auth/auth.module';
import { AccountsModule } from './api/accounts/accounts.module';
import { queues } from './queues/queues.modules';
import { intervals } from './intervals/intervals.modules';
import { ListsModule } from './api/lists/lists.module';
import { BullModule } from '@nestjs/bull';
import { BullConfigService } from './queues/bull-config/bull-config.service';
import { config } from './config';

@Module({
	imports: [
		ConfigModule.forRoot({
			isGlobal: true,
			load: [config],
			cache: true,
		}),
		BullModule.forRootAsync({ useClass: BullConfigService }),
		AccountsModule,
		AuthModule,
		ListsModule,
		...queues,
		...intervals,
	],
})
export class AppModule { }
