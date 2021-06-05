import { ExecutionContext, HttpStatus } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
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

			response.status(HttpStatus.TOO_MANY_REQUESTS).send({ message: 'You are being ratelimited.' });
		} else {
			await this.storageService.addRecord(ip, ttl);
			return true;
		}
	}
}
