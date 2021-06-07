import { Injectable, OnModuleInit } from '@nestjs/common';
import { BotService } from '../bot.service';

@Injectable()
export abstract class Event implements OnModuleInit {
	listener: 'on' | 'once';

	signal: string;

	constructor(public client: BotService) { }

	onModuleInit() {
		this.client[this.listener](this.signal, (...args) => {
			this.execute(...args);
		});

		this.client.logger.debug(`Event ${this.signal} bound.`);

		this.client.off(this.signal, () => {
			this.client.logger.debug(`Event ${this.signal} unbound.`);
		});
	}

	abstract execute(...args: any[]);
}
