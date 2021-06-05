import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from 'discord.js';

@Injectable()
export class BotService extends Client implements OnModuleInit {
	private logger = new Logger(BotService.name);

	constructor(private readonly config: ConfigService) {
		super();
	}

	onModuleInit() {
		return new Promise<void>((res) => {
			this.once('ready', () => {
				this.logger.log('Bot is connected and ready');
				res();
			});

			this.login(this.config.get('bot.token'));
		});
	}
}
