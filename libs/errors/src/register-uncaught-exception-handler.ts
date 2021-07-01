import { validate } from 'class-validator';
import { MessageEmbed, WebhookClient } from 'discord.js';
import { ExceptionsSchema } from '@librebird/config';
import { Util } from '@librebird/util';
import { Logger } from '@nestjs/common';

const logger = new Logger('UncaughtExceptionHandler');

export async function registerUncaughtExceptionHandler() {
	const exceptionConfig = new ExceptionsSchema();
	exceptionConfig.id = process.env.EXCEPTION_WEBHOOK_ID as string;
	exceptionConfig.token = process.env.EXCEPTION_WEBHOOK_TOKEN as string;

	const errors = await validate(exceptionConfig);
	if (errors.length > 0) {
		logger.error('Schematically validating exception configuration failed.', errors.map((error) => Object.values(error.constraints!).join('\n')).join('\n') );
		process.exit(1);
	}

	const client = new WebhookClient(exceptionConfig.id, exceptionConfig.token);

	process.on('uncaughtException', async (exception) => {
		const embed = new MessageEmbed()
			.setAuthor(exception.name)
			.setTitle(exception.message)
			.setColor(0xff2424)
			.setTimestamp();

		if (exception.stack) {
			embed.setDescription(`\`\`\`${exception.stack}\`\`\``);
			if (embed.description!.length > 2048) {
				try {
					const stackTrace = await Util.upload(exception.stack);
					embed.setDescription(stackTrace);
				} catch {
					embed.setDescription('Stack trace failed to upload. Check console.');
				}
			}
		}

		logger.error(exception);

		try {
			await client.send(embed);
		} catch (error) {
			logger.error(`Error logger failed to send message: ${error}`); // TO-DO replace this with custom logger
		}
	});

	logger.debug('Uncaught Exception Handler has been registered');
}
