import { Controller, Get, HttpStatus, Redirect } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma';

@Controller('auth')
export default class AuthController {
  constructor(private db: PrismaService, private config: ConfigService) { }

  @Get('login')
  @Redirect()
  login(): {
    url: string;
    statusCode: number;
  } {
    return {
      url: this.config.get('oauth.authorisationURL'),
      statusCode: HttpStatus.FOUND,
    };
  }
}
