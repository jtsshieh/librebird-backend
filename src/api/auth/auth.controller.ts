import {
	Body,
	Controller,
	Get,
	HttpStatus,
	Post,
	Req,
	Res,
	HttpException,
	UseGuards, Redirect,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { OnboardingDto } from './dto/onboarding.dto';
import { AuthService } from './auth.service';
import { AccountsService } from '../accounts/accounts.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('auth')
export class AuthController {
	constructor(private readonly auth: AuthService, private readonly accounts: AccountsService) { }

	@Get('')
	@UseGuards(AuthGuard('discord'))
	@Redirect()
	login(@Res({ passthrough: true }) res: Response) {
		return { url: res.locals.redirect };
	}

	@Post('onboarding')
	async onboard(@Req() request: Request) {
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
	async register(@Req() request: Request, @Res({ passthrough: true }) response: Response, @Body() onboardingDto: OnboardingDto) {
		if (!request.cookies.access_token) throw new HttpException('Please log in with Discord before onboarding.', HttpStatus.FORBIDDEN);

		const user = await this.auth.oauthClient.getUser(request.cookies.access_token)
			.catch(() => {
				throw new HttpException('Unable to fetch user information. Please provide new authentication credentials.', HttpStatus.UNAUTHORIZED);
			});

		if (!user.verified) throw new HttpException('Your linked Discord account email address is unverified.', HttpStatus.FORBIDDEN);

		const account = await this.accounts.create(onboardingDto.username, user.id, user.email);
		response.header('Authorization', await this.auth.login(account));

		return { message: 'Account successfully created.' };
	}
}
