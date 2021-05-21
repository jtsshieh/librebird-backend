import { Body, Controller, Get, HttpStatus, Post, Query, Redirect, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import { OnboardingDto } from '../../dto/onboarding.dto';
import { AuthService } from './auth.service';
import { AccountsService } from '../accounts/accounts.service';
import { GenericException } from 'src/exceptions/generic.exception';
import { JwtService } from '@nestjs/jwt';

@Controller('auth')
export class AuthController {
	constructor(private readonly auth: AuthService, private readonly accounts: AccountsService, private readonly jwt: JwtService) { }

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
	async callback(@Query('code') code: string, @Res() response: Response) {
		if (!code) throw new GenericException('Please pass a valid authorisation code as the "code" query.', HttpStatus.BAD_REQUEST);

		const authentication = await this.auth.oauthClient.tokenRequest({
			code,
			scope: ['identify', 'email'],
			grantType: 'authorization_code',
		}).catch(() => {
			throw new GenericException('Request validation failed. Please ensure that authorisation your code is valid.', HttpStatus.UNAUTHORIZED);
		});

		if (!['identify', 'email'].some((scope) => authentication.scope.includes(scope))) throw new GenericException('The authorised scope is invalid.', HttpStatus.FORBIDDEN);
		response.cookie('access_token', authentication.access_token);

		return response.status(HttpStatus.OK).send({ message: 'Successfully authorised with Discord.' });
	}

	@Post('onboard')
	async onboard(@Req() request: Request, @Res() response: Response, @Body() onboardingDto: OnboardingDto) {
		if (!request.cookies.access_token) throw new GenericException('Please log in with Discord before onboarding.', HttpStatus.FORBIDDEN);

		const user = await this.auth.oauthClient.getUser(request.cookies.access_token)
			.catch(() => {
				throw new GenericException('Unable to fetch user information. Please provide new authentication credentials.', HttpStatus.UNAUTHORIZED);
			});

		if (!user.verified) throw new GenericException('Your linked Discord account email address is unverified.', HttpStatus.FORBIDDEN);

		const account = await this.accounts.create(onboardingDto.username, user.id, user.email);
		response.header('Authorization', this.jwt.sign(account.id));
		response.cookie('user_data', user);

		response.status(HttpStatus.OK).send({ message: 'Account successfully created.' });
	}
}
