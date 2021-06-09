import { SharedBullConfigurationFactory } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class BullConfigService implements SharedBullConfigurationFactory {
	constructor(private readonly config: ConfigService) { }

	createSharedConfiguration() {
		return {
			redis: {
				host: this.config.get<string>('redis.host'),
				password: this.config.get<string>('redis.password'),
			},
		};
	}
}
