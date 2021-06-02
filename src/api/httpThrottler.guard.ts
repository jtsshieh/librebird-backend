import { ExecutionContext, HttpStatus } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { Request, Response } from 'express';

export class HttpThrottlerGuard extends ThrottlerGuard {
	async handleRequest(context: ExecutionContext, limit: number, ttl: number) {
		const request = context.switchToHttp().getRequest<Request>();
		const { ip } = request;

		const key = this.generateKey(context, ip);
		const ttls = await this.storageService.getRecord(key);

		if (ttls.length >= limit) {
			const response = context.switchToHttp().getResponse<Response>();
			response.header('X-Ratelimit-Limit', limit.toString());
			response.header('X-Ratelimit-Remaining', (this.options.ttl - ttls.length).toString());
			response.header('X-Ratelimit-Retry-After', (this.options.ttl - ttls.length).toString());
			response.status(HttpStatus.TOO_MANY_REQUESTS).send({ message: 'You are being ratelimited.' });
		} else {
			await this.storageService.addRecord(key, ttl);
			return true;
		}
	}
}
