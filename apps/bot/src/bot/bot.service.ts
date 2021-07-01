import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client, ClientEvents } from 'discord.js';
import { BotSettings } from './bot.settings';
import { BotUtil } from './bot.util';
import { Command } from '../commands/command.base';
import { Event } from '../events/event.base';

@Injectable()
export class BotService extends Client implements OnModuleInit {
	readonly logger = new Logger(BotService.name, true);

	readonly settings: BotSettings;

	readonly events = new Map<string, Event<keyof ClientEvents>>();

	readonly commands = new Map<string, Command>();

	readonly util = new BotUtil(this);

	constructor(config: ConfigService) {
		super({
			ws: { intents: ['GUILDS', 'GUILD_MEMBERS', 'GUILD_PRESENCES', 'GUILD_MESSAGES'] },
			messageCacheMaxSize: 0,
			http: { version: 8 },
		});

		this.settings = new BotSettings(this, config);
	}

	onModuleInit() {
		return new Promise<void>((res) => {
			this.once('ready', async () => {
				await this.settings.initialize();
				res();
			});

			this.login(this.settings.token);
		});
	}
}
