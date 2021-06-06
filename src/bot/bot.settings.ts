import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class BotSettings {
	readonly channels = { actions: this.config.get<string>('bot.channels.actions') };

	readonly guild = this.config.get<string>('bot.guild');

	readonly roles = { user: this.config.get<string>('bot.roles.user') };

	readonly token = this.config.get<string>('bot.token');

	constructor(private readonly config: ConfigService) { }
}
