import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Message, MessageEmbed } from 'discord.js';
import { BotService } from '../bot/bot.service';

@Injectable()
export class LoggingService {
	readonly hostname: string;

	private readonly logger = new Logger('LoggingService');

	constructor(private readonly bot: BotService, config: ConfigService) {
		this.hostname = config.get('server.hostname') as string;
	}

	async send(userId: string, content: MessageEmbed) {
		const log = await this.log(content);
		const dm = await this.dm(userId, content);
		return { dm, log };
	}

	async dm(userId: string, content: MessageEmbed) {
		const user = await this.bot.users.fetch(userId);
		let message: Message;
		try {
			message = await user.send(content);
		} catch (error) {
			this.logger.error(error);
			return null;
		}
		return message;
	}

	log(content: MessageEmbed) {
		return this.bot.settings.channels.actions.send(content);
	}
}
