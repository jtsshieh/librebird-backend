/* This file is a part of Librebird.
 *
 * Copyright (C) 2021 Rahul Kissoon <weeb_hiroyuki@outlook.com>, Justin Shieh <jtsshieh@outlook.com>
 *
 * Librebird is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * Librebird is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS for a particular purpose.  See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * with Librebird.  If not, see <https://www.gnu.org/licenses/>.
 */

import {
	Body,
	Controller,
	ForbiddenException,
	Get,
	Inject,
	Ip,
	Post,
	Query,
	Res,
	UnauthorizedException,
	UseGuards,
} from '@nestjs/common';
import { html } from 'common-tags';
import { Response } from 'express';
import { OnboardingDto } from './dto/onboarding.dto';
import { AccountsService } from '@librebird/common';
import { AuthGuard } from '@nestjs/passport';
import { SetCookie, SetCookieFunc } from '@nest-extensions/cookies';
import { ClientProxy } from '@nestjs/microservices';
import { BotToken, User } from '@librebird/microservices/bot';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { AuthService } from './auth.service';
import { TokensService } from '@librebird/tokens';

type LoginPayload = ErrorPayload | OnboardingPayload | SuccessPayload;

interface ErrorPayload {
	type: 'error';
	details: string;
}

interface OnboardingPayload {
	type: 'onboarding';
	accessToken: string;
}

interface SuccessPayload {
	type: 'success';
}


@Controller('auth')
export class AuthController {
	constructor(
		private readonly auth: AuthService,
		private readonly accounts: AccountsService,
		@Inject(BotToken) private readonly bot: ClientProxy,
		private readonly config: ConfigService,
		private readonly tokens: TokensService,
	) { }

	@Get('')
	@UseGuards(AuthGuard('discord'))
	login(@Res({ passthrough: true }) res: Response) {
		const payload: LoginPayload = res.locals.payload;

		const redirect = payload.type === 'success'
			? '/dashboard'
			: payload.type === 'error'
				? `/?error=${payload.details}`
				: payload.type === 'onboarding'
					? `/onboarding?access_token=${payload.accessToken}`
					: '/';


		return html`
			<script>
				if (window.opener) {
					window.opener.postMessage(${JSON.stringify({ source: 'librebird', payload })}, "${this.config.get('frontend.url')}");
					
					setTimeout(() => window.close(), 50)
				} else {
					window.location.assign("${redirect}");
                }
			</script>
		`;
	}


	@Get('onboarding')
	async onboard(@Query('access_token') accessToken: string) {
		if (!accessToken) throw new ForbiddenException('Please log in with Discord before onboarding.');

		const user = await this.auth.oauthClient.getUser(accessToken)
			.catch(() => {
				throw new UnauthorizedException('Unable to fetch user information. Please provide new authentication credentials.');
			});
		const { avatarUrl }: User = await firstValueFrom(this.bot.send({ route: 'user', action: 'fetch' }, user.id));

		return {
			username: user.username,
			discriminator: user.discriminator,
			email: user.email,
			avatarUrl,
		};
	}

	@Post('register')
	async register(@Query('access_token') accessToken: string, @SetCookie() setCookie: SetCookieFunc, @Body() body: OnboardingDto, @Ip() ip: string) {
		if (!accessToken) throw new ForbiddenException('Please log in with Discord before onboarding.');

		const user = await this.auth.oauthClient.getUser(accessToken)
			.catch(() => {
				throw new UnauthorizedException('Unable to fetch user information. Please provide new authentication credentials.');
			});
		if (!user.email) throw new ForbiddenException('There was no email on the discord account.');
		if (!user.verified) throw new ForbiddenException('Your linked Discord account email address is unverified.');

		const account = await this.accounts.create(body.username, user.id, user.email, body.pin, ip);
		setCookie('auth', await this.tokens.issue(account), { httpOnly: true });

		return { message: 'Account successfully created.' };
	}
}
