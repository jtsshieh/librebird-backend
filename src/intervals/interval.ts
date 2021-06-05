import { Logger, OnApplicationBootstrap } from '@nestjs/common';
import ms from 'ms';

export abstract class Interval implements OnApplicationBootstrap {
	logger = new Logger(Interval.name);

	constructor(public name: string, public interval: number) { }

	onApplicationBootstrap() {
		// temp solution
		setTimeout(() => {
			this.start();
		}, 10000);
	}

	private async start() {
		this.logger.log(`Initialising interval ${this.name}...`);
		let startedAt = Date.now();
		await this.execute();
		this.logger.log(`Successfully executed interval ${this.name} which took ${ms(Date.now() - startedAt, { long: true })}.`);

		setInterval(async () => {
			startedAt = Date.now();
			await this.execute();
			this.logger.log(`Successfully executed interval ${this.name} which took ${ms(Date.now() - startedAt, { long: true })}.`);
		}, this.interval);
	}

	abstract execute(): Promise<void> | void;
}
