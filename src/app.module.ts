import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { IntervalsModule } from './intervals/intervals.modules';
import { BullModule } from '@nestjs/bull';
import { BullConfigService } from './queues/bull-config/bull-config.service';
import yaml from 'js-yaml';
import { readFile } from 'fs/promises';
import { join } from 'path';
import { ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { HttpThrottlerGuard } from './api/http-throttler.guard';
import { PrismaSeederModule } from './prisma/seeder/prisma-seeder.module';
import { validate } from 'class-validator';
import { ConfigSchema } from './config.schema';
import { plainToClass } from 'class-transformer';
import { ApiModule } from './api/api.module';
import { QueuesModule } from './queues/queues.module';

@Module({
	imports: [
		ConfigModule.forRoot({
			isGlobal: true,
			load: [
				async () => {
					const configFile = await readFile(join(process.cwd(), './config.yaml'), { encoding: 'utf8' });
					const config = yaml.load(configFile);
					const configClass = plainToClass(ConfigSchema, config);
					const validationErrors = await validate(configClass);
					if (validationErrors.length) throw new Error(`Configuration did not pass schematic validation. ${validationErrors}`);

					return configClass;
				},
			],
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
