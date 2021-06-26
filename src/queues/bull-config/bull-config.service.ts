import { SharedBullConfigurationFactory } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class BullConfigService implements SharedBullConfigurationFactory {
	constructor(private readonly config: ConfigService) { }

	createSharedConfiguration() {
		return {
			redis: {
				host: this.config.get('redis.host'),
				port: this.config.get('redis.port'),
				password: this.config.get('redis.password'),
			},
		};
	}
}
