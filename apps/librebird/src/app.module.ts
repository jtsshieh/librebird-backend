import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Intervals } from './intervals/intervals.module';
import { BullModule } from '@nestjs/bull';
import { BullConfigService } from './queues/bull-config/bull-config.service';
import { ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { HttpThrottlerGuard } from './api/http-throttler.guard';
import { ApiModule } from './api/api.module';
import { Queues } from './queues/queues.module';
import { yamlLoader } from './config/yaml.loader';
import { PrismaSeederModule } from '@librebird/prisma';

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
		PrismaSeederModule.forRootAsync({
			useFactory: (config: ConfigService) => {
				return config.get('oauth.clientId') as string;
			},
			inject: [ConfigService],
		}),
		Queues,
		Intervals,
	],
	providers: [
		{
			provide: APP_GUARD,
			useClass: HttpThrottlerGuard,
		},
	],
})
export class AppModule { }
