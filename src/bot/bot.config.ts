import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class BotConfig {
	channels = { actions: this.config.get<string>('bot.channels.actions') };

	guild = this.config.get<string>('bot.guild');

	roles = { user: this.config.get<string>('bot.roles.user') };

	constructor(private config: ConfigService) { }
}
