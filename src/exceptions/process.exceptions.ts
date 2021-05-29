import { HttpException } from '@nestjs/common';

process.on('uncaughtException', (error) => {
	if (error instanceof HttpException) {
		const response = error.getResponse() as Record<string, any>;
		throw new Error(response.message);
	}

	throw error;
});
