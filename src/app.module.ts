import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './api/auth/auth.module';
import { AccountsModule } from './api/accounts/accounts.module';
import { queues } from './queues/queues.modules';
import { intervals } from './intervals/intervals.modules';
import { ListsModule } from './api/lists/lists.module';
import { BullModule } from '@nestjs/bull';
import { BullConfigService } from './queues/bull-config/bull-config.service';
import yaml from 'js-yaml';
import { readFile } from 'fs/promises';
import { join } from 'path';
import { ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { InfractionsModule } from './api/infractions/infractions.module';
import { HttpThrottlerGuard } from './api/http-throttler.guard';
import { PrismaSeederModule } from './prisma/seeder/prisma-seeder.module';

@Module({
	imports: [
		ConfigModule.forRoot({
			isGlobal: true,
			load: [
				async () => {
					const file = await readFile(join(process.cwd(), './config.yaml'));
					return yaml.load(file.toString()) as Record<string, any>;
				},
			],
			cache: true,
		}),
		BullModule.forRootAsync({ useClass: BullConfigService }),
		ThrottlerModule.forRoot({
			ttl: 60,
			limit: 15,
		}),

		PrismaSeederModule,

		AccountsModule,
		InfractionsModule,
		AuthModule,
		ListsModule,
		...queues,
		...intervals,
	],
	providers: [
		{
			provide: APP_GUARD,
			useClass: HttpThrottlerGuard,
		},
	],
})
export class AppModule { }
