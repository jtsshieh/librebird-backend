import { Channel } from 'discord.js';
import { BotService } from './bot.service';

enum SendMethod {
	Reply,
	Err,
}

export class BotUtil {
	constructor(private readonly client: BotService) { }

	reply(content: string, channel: Channel) {
		return this.send(content, channel, SendMethod.Reply);
	}

	err(content: string, channel: Channel) {
		return this.send(content, channel, SendMethod.Err);
	}

	private send(content: string, channel: Channel, method: SendMethod) {
		if (!channel.isText()) throw new TypeError('You can only send responses to text channels.');

		let emoji: string;
		switch (method) {
			case SendMethod.Reply:
				emoji = this.client.settings.emoji.check;
				break;

			case SendMethod.Err:
				emoji = this.client.settings.emoji.cross;
				break;
		}
		const maxLength = 1999 - emoji.length;
		if (content.length > maxLength) throw new RangeError(`Your content cannot exceed ${maxLength} characters in length.`);

		return channel.send(`${emoji} ${content}`);
	}
}
