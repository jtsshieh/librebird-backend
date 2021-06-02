import { Body, Controller, Get, HttpStatus, Post, Query, Redirect, Req, Res, HttpException, UseGuards } from '@nestjs/common';
import { Request, Response } from 'express';
import { OnboardingDto } from '../../dto/onboarding.dto';
import { AuthService } from './auth.service';
import { AccountsService } from '../accounts/accounts.service';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/prisma/prisma.service';
import { Throttle } from '@nestjs/throttler';

@Controller('auth')
export class AuthController {
	constructor(private readonly auth: AuthService, private readonly accounts: AccountsService, private readonly jwt: JwtService, private readonly db: PrismaService) { }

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
	@Throttle(5, 60 * 5)
	async callback(@Query('code') code: string, @Res() response: Response) {
		if (!code) throw new HttpException('Please pass a valid authorisation code as the "code" query.', HttpStatus.BAD_REQUEST);

		const authentication = await this.auth.oauthClient.tokenRequest({
			code,
			scope: ['identify', 'email'],
			grantType: 'authorization_code',
		}).catch(() => {
			throw new HttpException('Request validation failed. Please ensure that authorisation your code is valid.', HttpStatus.UNAUTHORIZED);
		});

		if (!['identify', 'email'].some((scope) => authentication.scope.includes(scope))) throw new HttpException('The authorised scope is invalid.', HttpStatus.FORBIDDEN);

		const user = await this.auth.oauthClient.getUser(authentication.access_token)
			.catch(() => {
				throw new HttpException('Unable to fetch user information. Please provide new authentication credentials.', HttpStatus.UNAUTHORIZED);
			});
		const account = await this.db.account.findFirst({ where: { discordId: user.id } });

		if (!account) {
			response.cookie('access_token', authentication.access_token);
			response.status(HttpStatus.TEMPORARY_REDIRECT).redirect('/onboarding');
		} else {
			response.header('Authorization', this.jwt.sign(account.id));
			response.status(HttpStatus.PERMANENT_REDIRECT).redirect('/dashboard');
		}
	}

	@Get('onboarding')
	@Throttle(20, 60)
	async onboarding(@Req() request: Request) {
		if (!request.cookies.access_token) throw new HttpException('Please log in with Discord before onboarding.', HttpStatus.FORBIDDEN);

		const user = await this.auth.oauthClient.getUser(request.cookies.access_token)
			.catch(() => {
				throw new HttpException('Unable to fetch user information. Please provide new authentication credentials.', HttpStatus.UNAUTHORIZED);
			});

		return {
			username: user.username,
			discriminator: user.discriminator,
			email: user.email,
		};
	}

	@Post('register')
	async register(@Req() request: Request, @Res() response: Response, @Body() onboardingDto: OnboardingDto) {
		if (!request.cookies.access_token) throw new HttpException('Please log in with Discord before onboarding.', HttpStatus.FORBIDDEN);

		const user = await this.auth.oauthClient.getUser(request.cookies.access_token)
			.catch(() => {
				throw new HttpException('Unable to fetch user information. Please provide new authentication credentials.', HttpStatus.UNAUTHORIZED);
			});

		if (!user.verified) throw new HttpException('Your linked Discord account email address is unverified.', HttpStatus.FORBIDDEN);

		const account = await this.accounts.create(onboardingDto.username, user.id, user.email);
		response.header('Authorization', this.jwt.sign(account.id));
		response.cookie('user_data', user);

		response.status(HttpStatus.OK).send({ message: 'Account successfully created.' });
	}
}
