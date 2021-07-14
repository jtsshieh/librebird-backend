import { SharedBullConfigurationFactory } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { QueueOptions } from 'bull';

@Injectable()
export class BullConfigService implements SharedBullConfigurationFactory {
	constructor(private readonly config: ConfigService) { }

	createSharedConfiguration(): QueueOptions {
		return {
			redis: {
				host: this.config.get('redis.host') || 'localhost',
				port: this.config.get('redis.port') || 6379,
				password: this.config.get('redis.password'),
			},
		};
	}
}
