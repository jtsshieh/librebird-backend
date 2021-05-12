import { HttpException } from '@nestjs/common';

export class Exception extends HttpException {
  constructor(message: string, statusCode: number) {
    super({ message }, statusCode);
  }
}
