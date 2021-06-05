import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { queues } from './queues/queues.modules';
import { intervals } from './intervals/intervals.modules';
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
import { BotModule } from './bot/bot.module';
import { ApiModule } from './api/api.module';

@Module({
	imports: [
		ConfigModule.forRoot({
			isGlobal: true,
			load: [
				async () => {
					const file = await readFile(join(process.cwd(), './config.yaml'));
					const config = yaml.load(file.toString());
					const configClass = plainToClass(ConfigSchema, config);
					const validationErrors = await validate(configClass);
					if (validationErrors.length > 0) throw new Error(`Config did not pass validation: ${validationErrors}`);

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
