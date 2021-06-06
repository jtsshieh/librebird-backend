import { forwardRef, Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Client } from 'discord.js';
import { BotSettings } from './bot.settings';

@Injectable()
export class BotService extends Client implements OnModuleInit {
	readonly logger = new Logger(BotService.name, true);

	constructor(@Inject(forwardRef(() => BotSettings)) public readonly settings: BotSettings) {
		super({ ws: { intents: ['GUILDS', 'GUILD_MEMBERS', 'GUILD_PRESENCES'] }, messageCacheMaxSize: 0 });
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
