import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { IntervalsModule } from './intervals/intervals.modules';
import { BullModule } from '@nestjs/bull';
import { BullConfigService } from './queues/bull-config/bull-config.service';
import { ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { HttpThrottlerGuard } from './api/http-throttler.guard';
import { PrismaSeederModule } from './prisma/seeder/prisma-seeder.module';
import { ApiModule } from './api/api.module';
import { QueuesModule } from './queues/queues.module';
import { yamlLoader } from './config/yaml.loader';

@Module({
	imports: [
		ConfigModule.forRoot({
			isGlobal: true,
			load: [yamlLoader],
			cache: true,
		}),
		BullModule.forRootAsync({ useClass: BullConfigService }),
		ThrottlerModule.forRoot({
			ttl: 60,
			limit: 15,
		}),
		ApiModule,
		PrismaSeederModule,
		QueuesModule,
		IntervalsModule,
	],
	providers: [
		{
			provide: APP_GUARD,
			useClass: HttpThrottlerGuard,
		},
	],
})
export class AppModule { }
