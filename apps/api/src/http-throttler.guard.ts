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

import { ExecutionContext } from '@nestjs/common';
import { ThrottlerException, ThrottlerGuard } from '@nestjs/throttler';
import { Request, Response } from 'express';

export class HttpThrottlerGuard extends ThrottlerGuard {
	async handleRequest(context: ExecutionContext, limit: number, ttl: number) {
		const request = context.switchToHttp().getRequest<Request>();
		const { ip } = request;
		if (['127.0.0.1', 'localhost'.includes(ip)]) return true;

		const ttls = await this.storageService.getRecord(ip);

		if (ttls.length >= limit) {
			const response = context.switchToHttp().getResponse<Response>();

			response.header('X-Ratelimit-Limit', limit.toString());
			response.header('X-Ratelimit-Remaining', (limit - ttls.length).toString());
			const [startedAt] = ttls;
			const last = ttls[ttls.length - 1];
			const processingTime = Date.now() - last;
			const within = Math.round((startedAt - last - processingTime) / 1e3);
			const retryAfter = ttl - within;
			response.header('X-Ratelimit-Retry-After', retryAfter.toString());
			throw new ThrottlerException('You are being ratelimited.');
		} else {
			await this.storageService.addRecord(ip, ttl);
			return true;
		}
	}
}
