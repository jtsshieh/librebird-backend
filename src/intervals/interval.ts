import { Logger } from '@nestjs/common';
import ms from 'ms';

export abstract class Interval {
  logger = new Logger(this.name);

  constructor(public name: string, public interval: number) {
    this.start();
  }

  private async start() {
    this.logger.log(`Initialising interval ${this.name}...`);
    let startedAt = Date.now();
    await this.execute();
    this.logger.log(`Successfully executed interval ${this.name} which took ${ms(Date.now() - startedAt, { long: true })}.`);

    setInterval(async () => {
      this.logger.log(`Started interval ${this.name}.`);
      startedAt = Date.now();
      await this.execute();
      this.logger.log(`Ended interval ${this.name} after ${ms(Date.now() - startedAt, { long: true })}.`);
    }, this.interval);
  }

  abstract execute(): Promise<void> | void;
}
