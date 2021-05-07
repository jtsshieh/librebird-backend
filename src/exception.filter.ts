import { ArgumentsHost, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import { Response } from 'express';

export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status = exception.getStatus();

    switch (status) {
      case HttpStatus.INTERNAL_SERVER_ERROR:
        response.status(HttpStatus.INTERNAL_SERVER_ERROR).send({ message: 'An internal server error occurred while processing your request. Please try again later.' });
        break;

      case HttpStatus.NOT_FOUND:
        response.status(HttpStatus.NOT_FOUND).send({ message: 'The requested endpoint could not be located.' });
        break;
    }
  }
}
