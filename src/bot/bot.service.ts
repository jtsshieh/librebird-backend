import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from 'eris';

@Injectable()
export class BotService extends Client implements OnApplicationBootstrap {
	channels = { actions: <string>(this.config.get('channels.actions')) };

	guild = <string>(this.config.get('guild'));

	roles = { user: <string>(this.config.get('roles.user')) };

	constructor(private config: ConfigService) {
		super(config.get('token'), {
			intents: 259,
			restMode: true,
		});
	}

	async onApplicationBootstrap() {
		await this.connect();
	}
}
