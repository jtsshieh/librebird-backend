import { Logger, OnApplicationBootstrap } from '@nestjs/common';
import { clc } from '@nestjs/common/utils/cli-colors.util';

export abstract class Interval implements OnApplicationBootstrap {
	readonly logger = new Logger(Interval.name);

	constructor(public name: string, public interval: number) { }

	onApplicationBootstrap() {
		const initialize = async () => {
			const startedAt = Date.now();

			await this.start();
			const remaining = Date.now() - startedAt;

			if (remaining > this.interval) {
				setTimeout(() => {
					initialize();
				}, remaining);
			} else {
				initialize();
			}
		};

		initialize();
	}

	private async start() {
		const startedAt = Date.now();
		await this.execute();
		const duration = Date.now() - startedAt;

		console.log(`Successfully executed interval ${this.name}. ${clc.yellow(`+${duration} ms`)}`);
	}

	abstract execute(): Promise<void> | void;
}
