import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Response } from 'express';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private logger = new Logger(HttpException.name);

  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status = exception.getStatus();
    if (status === HttpStatus.INTERNAL_SERVER_ERROR) this.logger.error(exception);

    switch (status) {
      case HttpStatus.INTERNAL_SERVER_ERROR:
        response.status(HttpStatus.INTERNAL_SERVER_ERROR).send({ message: 'An internal server error occurred while processing your request. Please try again later.' });
        break;

      case HttpStatus.NOT_FOUND:
        response.status(HttpStatus.NOT_FOUND).send({ message: 'The requested endpoint could not be located.' });
        break;

      default:
        response.status(status).send({ message: exception.message });
        break;
    }
  }
}
