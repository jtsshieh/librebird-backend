import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Client } from 'discord.js';
import { BotSettings } from './bot.settings';

@Injectable()
export class BotService extends Client implements OnModuleInit {
	readonly logger = new Logger(BotService.name);

	constructor(public readonly config: BotSettings) {
		super({ ws: { intents: ['GUILDS', 'GUILD_MEMBERS', 'GUILD_PRESENCES'] } });
	}

	onModuleInit() {
		return new Promise<void>((res) => {
			this.once('ready', () => {
				res();
			});

			this.login(this.config.token);
		});
	}
}
