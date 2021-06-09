import { forwardRef, Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { exec } from 'child_process';
import { MessageEmbed } from 'discord.js';
import hastebin from 'hastebin-gen';
import { BotService } from '../bot/bot.service';

@Injectable()
export class UtilService {
	private readonly hastebinServer: string;

	private readonly logger = new Logger(UtilService.name);

	constructor(@Inject(forwardRef(() => BotService)) private readonly client: BotService, readonly config: ConfigService) {
		this.hastebinServer = config.get('hastebinServer');
	}

	exec<T>(command: string) {
		return new Promise<T | string>((res, rej) => {
			let output = '';

			const execution = exec(command);
			execution.stdout.on('data', (chunk) => {
				output += chunk;
			});
			execution.stderr.on('data', (chunk) => {
				output += chunk;
			});
			execution.on('error', (error) => {
				output += error;
			});

			execution.once('close', (code) => {
				execution.stdout.off('data', (chunk) => {
					output += chunk;
				});
				execution.stderr.off('data', (chunk) => {
					output += chunk;
				});
				if (code !== 0) rej(new Error(output));
				res(output);
			});
		});
	}

	async handleError(error: Error) {
		this.logger.error(error.message, error.stack);

		const errorEmbed = new MessageEmbed()
			.setTitle(error.message)
			.setAuthor(error.name)
			.setColor(0xff292b)
			.setTimestamp();

		let stack = `\`\`\`${error.stack}\`\`\``;
		if (error.stack?.length > 2048) {
			stack = await hastebin(stack, {
				extension: 'txt',
				url: this.hastebinServer,
			});
		}
		errorEmbed.setDescription(stack);

		const channel = this.client.settings.channels.errors;
		await channel.send(errorEmbed);
	}
}
