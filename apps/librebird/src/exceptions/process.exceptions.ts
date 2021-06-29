import { validateOrReject, ValidationError } from 'class-validator';
import { MessageEmbed, WebhookClient } from 'discord.js';
import { ExceptionsSchema } from '../../../../libs/config/src/config/exceptions.schema';
import { Util } from '../util';

const exceptionConfig = new ExceptionsSchema();
exceptionConfig.id = process.env.EXCEPTION_WEBHOOK_ID as string;
exceptionConfig.token = process.env.EXCEPTION_WEBHOOK_TOKEN as string;
validateOrReject(exceptionConfig)
	.catch((errors: ValidationError[]) => {
		console.error('Schematically validating exception configuration failed.');
		console.error(errors.map((error) => Object.values(error.constraints!)));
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
