import { validateOrReject, ValidationError } from 'class-validator';
import { MessageEmbed, WebhookClient } from 'discord.js';
import { ExceptionsSchema } from '../config/exceptions.schema';
import { Util } from '../util';

const exceptionConfig = new ExceptionsSchema();
exceptionConfig.id = process.env.ERROR_WEBHOOK_ID as string;
exceptionConfig.token = process.env.ERROR_WEBHOOK_TOKEN as string;
validateOrReject(exceptionConfig)
	.catch((errors: ValidationError[]) => {
		console.error('Validating error configuration failed.');
		for (const error of errors) console.error(error);
		process.exit(1);
	})
	.then(() => {
		const client = new WebhookClient(exceptionConfig.id, exceptionConfig.token);

		process.on('uncaughtException', async (exception) => {
			const embed = new MessageEmbed()
				.setAuthor(exception.name)
				.setTitle(exception.message)
				.setColor(0xff2424)
				.setTimestamp();

			if (exception.stack) {
				embed.setDescription(`\`\`\`${exception.stack}\`\`\``);
				if (embed.description!.length > 2048) embed.setDescription(await Util.upload(exception.stack));
			}

			client.send(embed);
		});
	});
