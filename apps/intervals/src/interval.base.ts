/* This file is a part of Librebird.
 *
 * Copyright (C) 2021 Rahul Kissoon <weeb_hiroyuki@outlook.com>, Justin Shieh <jtsshieh@outlook.com>
 *
 * Librebird is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * Librebird is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS for a particular purpose.  See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * with Librebird.  If not, see <https://www.gnu.org/licenses/>.
 */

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
