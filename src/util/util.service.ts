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
		this.hastebinServer = config.get('hastebinServer') as string;
	}

	exec<T>(command: string) {
		return new Promise<T | string>((res, rej) => {
			let output = '';

			const execution = exec(command);
			const listener = (chunk: any) => {
				output += chunk;
			};

			if (execution.stdout) execution.stdout.on('data', listener);
			if (execution.stderr) execution.stderr.on('data', listener);

			execution.on('error', listener);

			execution.once('close', (code) => {
				if (execution.stdout) execution.stdout.off('data', listener);
				if (execution.stderr) execution.stderr.off('data', listener);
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
		if (error.stack && error.stack.length > 2048) stack = await this.upload(stack);

		errorEmbed.setDescription(stack);

		const channel = this.client.settings.channels.errors;
		await channel.send(errorEmbed);
	}

	async upload(text: string, extension = 'txt') {
		const url = await hastebin(text, {
			extension,
			url: this.hastebinServer,
		});
		return url;
	}
}
