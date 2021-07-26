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
import { Response } from 'express';
import { OnboardingDto } from './dto/onboarding.dto';
import { AuthGuard } from '@nestjs/passport';
import { SetCookie, SetCookieFunc } from '@nest-extensions/cookies';
import { ClientProxy } from '@nestjs/microservices';
import { BotToken, User } from '@librebird/services/bot';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { AuthService } from './auth.service';
import { TokensService } from '@librebird/tokens';
import { AccountsService } from '@librebird/feature/accounts';
import { html } from 'common-tags';

namespace Payload {
	export interface Error {
		state: 'error';
		message: string;
	}

	export interface Onboarding {
		state: 'onboarding';
		accessToken: string;
	}

	export interface Success {
		state: 'success';
	}
}

type Returned = Payload.Error | Payload.Onboarding | Payload.Success;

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
		const payload: Returned = res.locals.payload;

		let redirect: `/${string}`;
		switch (payload.state) {
			case 'error':
				redirect = `/error?query=${encodeURIComponent(payload.message)}`;
				break;

			case 'onboarding':
				redirect = `/onboarding?access_token=${payload.accessToken}`;
				break;

			case 'success':
				redirect = '/dashboard';
				break;
		}

		return html`
			<script>
				if (window.opener) {
					window.opener.postMessage({ target: "librebird", url: "${redirect}" }, "${this.config.get('frontend.url')}");
				} else {
					window.location.assign("${this.config.get('frontend.url')}${redirect}");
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
