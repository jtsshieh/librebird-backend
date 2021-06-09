import { BotService } from '../bot.service';
import { Event } from './event.base';

export class ReadyEvent extends Event<'ready'> {
	constructor(client: BotService) {
		super(client);

		this.listener = 'once';
		this.signal = 'ready';
	}

	async execute() {
		if (!this.client.user) throw new Error('Bot user isn\'t filled');
		this.client.logger.log(`Connected to the Discord gateway as ${this.client.user.tag}.`);
		this.client.logger.debug(`Users: ${this.client.users.cache.size}`);
		this.client.logger.debug(`Guilds: ${this.client.guilds.cache.size}`);
	}
}
