import { Logger, OnApplicationBootstrap } from '@nestjs/common';
import { clc } from '@nestjs/common/utils/cli-colors.util';

export abstract class Interval implements OnApplicationBootstrap {
	readonly logger: Logger;

	constructor(readonly name: string, readonly interval: number) {
		this.logger = new Logger(name);
	}

	onApplicationBootstrap() {
		const initialize = async () => {
			const startedAt = Date.now();

			await this.start();
			const duration = Date.now() - startedAt;

			if (duration < this.interval) {
				setTimeout(() => {
					initialize();
				}, this.interval - duration);
			} else {
				initialize();
			}
		};

		initialize();
	}

	private async start() {
		const startedAt = Date.now();

		try {
			await this.execute();
			const duration = Date.now() - startedAt;
			this.logger.log(`Successfully executed ${this.name}. ${clc.yellow(`+${duration} ms`)}`);
		} catch (error) {
			this.logger.error(error);
		}
	}

	abstract execute(): Promise<void> | void;
}
