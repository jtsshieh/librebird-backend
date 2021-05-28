import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from 'eris';

@Injectable()
export class BotService extends Client implements OnModuleInit {
	channels = { actions: this.config.get<string>('channels.actions') };

	guild = this.config.get<string>('guild');

	roles = { user: this.config.get<string>('roles.user') };

	constructor(private readonly config: ConfigService) {
		super(config.get('token'), {
			intents: 259,
			restMode: true,
		});
	}

	onModuleInit() {
		return new Promise<void>((res) => {
			this.once('ready', () => {
				res();
			});

			this.connect();
		});
	}

	async resolveUser(id: string) {
		let user = this.users.get(id);
		if (!user) user = await this.getRESTUser(id).catch();
		return user;
	}

	async resolveGuild(id: string) {
		let guild = this.guilds.get(id);
		if (!guild) guild = await this.getRESTGuild(id).catch();
		return guild;
	}
}
