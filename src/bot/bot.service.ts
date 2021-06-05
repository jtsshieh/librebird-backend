import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from 'discord.js';

@Injectable()
export class BotService extends Client implements OnModuleInit {
	private logger = new Logger(BotService.name, true);

	constructor(private readonly config: ConfigService) {
		super({ ws: { intents: ['GUILDS', 'GUILD_MEMBERS', 'GUILD_PRESENCES'] }, messageCacheMaxSize: 0 });
	}

	onModuleInit() {
		return new Promise<void>((res) => {
			this.once('ready', () => {
				this.logger.log(`Librebird is now connected to the Discord gateway as ${this.user.tag}.`);
				this.logger.debug(`Users: ${this.users.cache.size}`);
				this.logger.debug(`Guilds: ${this.guilds.cache.size}`);
				res();
			});

			this.login(this.config.get('bot.token'));
		});
	}
}
