import {
	Body,
	Controller,
	Get,
	Post,
	Res,
	UseGuards, Redirect, ForbiddenException, UnauthorizedException, Ip,
} from '@nestjs/common';
import { Response } from 'express';
import { OnboardingDto } from './dto/onboarding.dto';
import { AuthService } from './auth.service';
import { AccountsService } from '../accounts/accounts.service';
import { AuthGuard } from '@nestjs/passport';
import { Cookies, SetCookie, SetCookieFunc } from '@nest-extensions/cookies';
import { Client, ClientProxy, Transport } from '@nestjs/microservices';
import { User } from '../../../../bot/src/interfaces/user.interface';

@Controller('auth')
export class AuthController {
	@Client({ transport: Transport.TCP, options: { port: 3001 } })
	private readonly bot: ClientProxy;

	constructor(private readonly auth: AuthService, private readonly accounts: AccountsService) { }

	@Get('')
	@UseGuards(AuthGuard('discord'))
	@Redirect()
	login(@Res({ passthrough: true }) res: Response) {
		return { url: res.locals.redirect };
	}

	@Get('onboarding')
	async onboard(@Cookies('access_token') accessToken: string) {
		if (!accessToken) throw new ForbiddenException('Please log in with Discord before onboarding.');

		const user = await this.auth.oauthClient.getUser(accessToken)
			.catch(() => {
				throw new UnauthorizedException('Unable to fetch user information. Please provide new authentication credentials.');
			});
		const { avatarUrl }: User = await this.bot.send('fetch_user', user.id).toPromise();

		return {
			username: user.username,
			discriminator: user.discriminator,
			email: user.email,
			avatarUrl,
		};
	}

	@Post('register')
	async register(@Cookies('access_token') accessToken: string, @SetCookie() setCookie: SetCookieFunc, @Body() onboardingDto: OnboardingDto, @Ip() ip: string) {
		if (!accessToken) throw new ForbiddenException('Please log in with Discord before onboarding.');

		const user = await this.auth.oauthClient.getUser(accessToken)
			.catch(() => {
				throw new UnauthorizedException('Unable to fetch user information. Please provide new authentication credentials.');
			});
		if (!user.email) throw new ForbiddenException('There was no email on the discord account.');
		if (!user.verified) throw new ForbiddenException('Your linked Discord account email address is unverified.');

		const account = await this.accounts.create(onboardingDto.username, user.id, user.email, onboardingDto.pin, ip);
		setCookie('Authorization', await this.auth.login(account));

		return { message: 'Account successfully created.' };
	}
}
