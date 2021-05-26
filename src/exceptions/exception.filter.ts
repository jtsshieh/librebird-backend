import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Response } from 'express';
import { GenericException } from './generic.exception';

@Catch(GenericException, Error)
export class HttpExceptionFilter implements ExceptionFilter {
	private logger = new Logger(HttpExceptionFilter.name);

	catch(exception: GenericException | Error, host: ArgumentsHost) {
		const ctx = host.switchToHttp();
		const response = ctx.getResponse<Response>();

		if (exception instanceof HttpException) {
			if (exception.getStatus() === HttpStatus.FORBIDDEN) response.status(HttpStatus.FORBIDDEN).send({ message: 'You\'re missing the required permissions to access this endpoint.' });
		} else if ((exception as GenericException).statusCode === HttpStatus.INTERNAL_SERVER_ERROR || exception instanceof Error) {
			this.logger.error(exception instanceof Error ? exception : exception.message);
			response.status(HttpStatus.INTERNAL_SERVER_ERROR).send({ message: 'An internal server error occurred while processing your request. Please try again later.' });
		} else {
			switch (exception.statusCode) {
				case HttpStatus.NOT_FOUND:
					response.status(HttpStatus.NOT_FOUND).send({ message: 'The requested endpoint could not be located.' });
					break;

				default:
					response.status(exception.statusCode).send({ message: exception.message });
					break;
			}
		}
	}
}
