import { Logger, OnApplicationBootstrap } from '@nestjs/common';
import ms from 'ms';
import { clc } from '@nestjs/common/utils/cli-colors.util';

export abstract class Interval implements OnApplicationBootstrap {
	private logger = new Logger(Interval.name);
	private startedAt: number;

	constructor(public name: string, public interval: number) { }

	onApplicationBootstrap() {
		// temp solution
		setTimeout(() => {
			this.start();
		}, 10000);
	}

	private async start() {
		this.logger.log(`Initialising interval ${this.name}...`);

		await this.executeInterval();
		setInterval(() => this.executeInterval(), this.interval);
	}

	private async executeInterval() {
		this.startedAt = Date.now();
		this.logger.debug(`Executing interval ${this.name}...`);
		await this.execute();
		this.logger.log(`Successfully executed interval ${this.name} ${clc.yellow(`+${ms(Date.now() - this.startedAt)}`)}`);
	}

	abstract execute(): Promise<void> | void;
}
