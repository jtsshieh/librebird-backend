import { Event } from './event.base';
import { BotService } from '../bot/bot.service';

export class DebugEvent extends Event<'debug'> {
	constructor(client: BotService) {
		super(client);

		this.listener = 'on';
		this.signal = 'debug';
	}

	execute(message: string) {
		this.client.logger.debug(message);
	}
}
