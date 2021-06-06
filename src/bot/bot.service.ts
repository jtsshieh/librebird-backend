import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from 'discord.js';
import { BotSettings } from './bot.settings';

@Injectable()
export class BotService extends Client implements OnModuleInit {
	readonly logger = new Logger(BotService.name, true);

	readonly settings: BotSettings;

	constructor(config: ConfigService) {
		super({ ws: { intents: ['GUILDS', 'GUILD_MEMBERS', 'GUILD_PRESENCES'] }, messageCacheMaxSize: 0 });

		this.settings = new BotSettings(this, config);
	}

	onModuleInit() {
		return new Promise<void>((res) => {
			this.once('ready', () => {
				res();
			});

			this.login(this.settings.token);
		});
	}
}
