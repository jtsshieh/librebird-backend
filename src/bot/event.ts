import { Injectable, OnModuleInit } from '@nestjs/common';
import { BotService } from './bot.service';

@Injectable()
export abstract class Event implements OnModuleInit {
	listener: string;

	signal: string;

	constructor(public client: BotService) { }

	onModuleInit() {
		this.client[this.listener](this.signal, () => {
			this.execute();
		});

		this.client.logger.debug(`Event ${this.signal} bound.`);

		this.client.off(this.signal, () => {
			this.client.logger.debug(`Event ${this.signal} unbound.`);
		});
	}

	abstract execute();
}
