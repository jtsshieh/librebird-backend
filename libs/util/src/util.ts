/* This file is a part of Librebird.
 *
 * Copyright (C) 2021 Rahul Kissoon <weeb_hiroyuki@outlook.com>, Justin Shieh <jtsshieh@outlook.com>
 *
 * Librebird is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * Librebird is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS for a particular purpose.  See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * with Librebird.  If not, see <https://www.gnu.org/licenses/>.
 */

import { exec } from 'child_process';
import { validateOrReject } from 'class-validator';
import { MessageEmbed, WebhookClient } from 'discord.js';
import hastebin from 'hastebin-gen';
import { WebhookSchema } from '@librebird/config';
import { Logger, Type } from '@nestjs/common';
import { Account, Permission } from '@prisma/client';
import { codeBlock, italic } from '@discordjs/builders';

export class Util {
	static logger = new Logger(Util.name);


	static getAllExports(exports: Record<string, Type>) {
		return Object.values(exports).flatMap((mod) => Object.values(mod));
	}

	static exec<T>(command: string) {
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

	static hasPermissions(account: Account, roles: Permission[]) {
		if (account.permissions.includes(Permission.ADMINISTRATOR)) return true;
		if (roles.includes(Permission.ADMINISTRATOR)) return false;
		return roles.every((role) => account.permissions.includes(role));
	}

	static async getWebhookClient() {
		if (!process.env.WEBHOOK_ID) throw new Error('Please specify a webhook ID');
		if (!process.env.WEBHOOK_TOKEN) throw new Error('Please specify a webhook token');

		const config = new WebhookSchema();
		config.id = process.env.WEBHOOK_ID;
		config.token = process.env.WEBHOOK_TOKEN;
		try {
			await validateOrReject(config);
		} catch (error) {
			this.logger.error(error);
			process.exit(1);
		}

		return new WebhookClient(config.id, config.token);
	}

	static async handleUncaughtExceptions() {
		const client = await Util.getWebhookClient();
		const logger = new Logger('UncaughtExceptionHandler');

		process.on('uncaughtException', async (exception) => {
			const embed = new MessageEmbed()
				.setAuthor(exception.name)
				.setTitle(exception.message)
				.setColor(0xff2424)
				.setTimestamp();

			if (exception.stack) {
				const { stack } = exception;
				const description = codeBlock(stack);

				if (description.length > 4096) {
					try {
						const url = await Util.upload(stack);
						embed.setDescription(url);
					} catch {
						embed.setDescription(italic('Failed to upload stack trace. The console contains more information.'));
					}
				} else {
					embed.setDescription(description);
				}
			}

			logger.error(exception);
			try {
				await client.send(embed);
			} catch (error) {
				logger.error(error);
			}
		});

		logger.debug('Uncaught Exception Handler has been registered');
	}

	static async upload(text: string, extension = 'txt') {
		const url = await hastebin(text, {
			extension,
			url: 'https://hastebin.com',
		});
		return url;
	}
}
