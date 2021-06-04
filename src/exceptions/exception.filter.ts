import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import { Response } from 'express';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
	catch(exception: HttpException, host: ArgumentsHost) {
		const ctx = host.switchToHttp();
		const response = ctx.getResponse<Response>();
		if (response.headersSent) return;

		if (exception instanceof HttpException) {
			const statusCode = exception.getStatus();
			console.log(exception.message);
			switch (statusCode) {
				case HttpStatus.NOT_FOUND:
					response.status(statusCode).send({ message: 'The requested endpoint was not found.' });
					break;

				case HttpStatus.FORBIDDEN:
					response.status(statusCode).send({ message: 'You are missing the required permissions to access this endpoint.' });
					break;

				case HttpStatus.BAD_REQUEST: {
					const { message, errors } = exception.getResponse() as Record<string, string | string[]>;
					response.status(statusCode).send({ message, errors });
					break;
				}

				case HttpStatus.INTERNAL_SERVER_ERROR:
					response.status(statusCode).send({ message: 'An internal server error occurred. Please try again later.' });
					break;

				default:
					response.status(statusCode).send({ message: exception.message });
					break;
			}
		} else {
			throw exception;
		}
	}
}
