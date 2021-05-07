import { Body, Controller, Get, HttpException, HttpStatus, Query, Redirect, Req, Res } from '@nestjs/common';
import axios, { AxiosResponse } from 'axios';
import { Request, Response } from 'express';
import { OnboardingDto } from '../../dto/onboarding.dto';
import { Token } from '../../../typings/Token';
import { User } from '../../../typings/User';
import { AuthService } from './auth.service';
import { PrismaService } from '../../prisma';
import { AccountsService } from '../accounts/accounts.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly db: PrismaService, private readonly auth: AuthService, private readonly accounts: AccountsService) { }

  @Get('login')
  @Redirect()
  login(): {
    url: string;
    statusCode: number;
  } {
    return {
      url: this.auth.oauth.authorisationURL,
      statusCode: HttpStatus.FOUND,
    };
  }

  @Get('callback')
  async callback(@Query() code: string, @Res() response: Response) {
    if (!code) throw new HttpException({ message: 'Please pass a valid authorisation code as the "code" query.' }, HttpStatus.BAD_REQUEST);

    const authentication: AxiosResponse<Token> = await axios.post('https://discord.com/api/v8/oauth2/token', {
      client_id: this.auth.oauth.clientID,
      client_secret: this.auth.oauth.clientSecret,
      grant_type: 'authorization_code',
      code,
      redirect_uri: this.auth.oauth.callbackURI,
    });
    if (!['identify', 'email'].some((scope) => authentication.data.scope.includes(scope))) throw new HttpException({ message: 'The authorised scope is invalid.' }, HttpStatus.FORBIDDEN);
    response.cookie('access_token', authentication.data.access_token);

    await axios('https://discord.com/api/v8/users/@me', { headers: { Authorization: authentication.data.access_token } });
    return { message: 'Successfully authorised with Discord.' };
  }

  @Get('onboard')
  async onboard(@Req() request: Request, @Res() response: Response, @Body() onboardingDto: OnboardingDto) {
    if (!request.cookies.access_token) throw new HttpException({ message: 'Please log in with Discord before onboarding.' }, HttpStatus.FORBIDDEN);

    const user: AxiosResponse<User> = await axios.post('https://discord.com/api/v8/users/@me', { headers: { Authorization: request.cookies.access_token } });
    if (!user.data.verified) throw new HttpException({ message: 'Your linked Discord account email address is unverified.' }, HttpStatus.FORBIDDEN);

    await this.accounts.create(onboardingDto.username, user.data.id, user.data.email);
    response.cookie('user_data', user.data);
    return { message: 'Account successfully created.' };
  }
}
