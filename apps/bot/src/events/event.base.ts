import { Injectable, OnModuleInit } from '@nestjs/common';
import { ClientEvents } from 'discord.js';
import { BotService } from '../bot/bot.service';

@Injectable()
export abstract class Event<T extends keyof ClientEvents> implements OnModuleInit {
	protected listener: 'on' | 'once';

	protected signal: T;

	constructor(public readonly client: BotService) { }

	onModuleInit() {
		this.client[this.listener](this.signal, (...args) => {
			this.execute(...args);
		});

		this.client.events.set(this.signal, this);
		this.client.logger.debug(`Event ${this.signal} bound.`);

		this.client.off(this.signal, () => {
			this.client.events.delete(this.signal);
			this.client.logger.debug(`Event ${this.signal} unbound.`);
		});
	}

	abstract execute(...args: ClientEvents[T]): unknown;
}
