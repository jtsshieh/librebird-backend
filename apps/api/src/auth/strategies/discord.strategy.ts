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

import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Profile, Strategy } from 'passport-discord';
import { Request, Response } from 'express';
import { TokensService } from '@librebird/tokens';
import { AuthService } from '../auth.service';
import { AccountsService } from '../../../../../libs/feature/accounts/src';

@Injectable()
export class DiscordStrategy extends PassportStrategy(Strategy) {
	constructor(
		private readonly auth: AuthService,
		private readonly tokens: TokensService,
		private readonly accounts: AccountsService,
	) {
		super({
			passReqToCallback: true,
			clientID: auth.oauth.clientID,
			clientSecret: auth.oauth.clientSecret,
			callbackURL: auth.oauth.redirectURI,
			scope: ['identify', 'email'],
		});
	}

	async validate(req: Request, accessToken: string, _refreshToken: string, profile: Profile) {
		const account = await this.accounts.find(profile.id);

		const res = req.res as Response;
		if (!account) {
			res.locals.payload = { state: 'onboarding', accessToken: accessToken };
		} else {
			res.cookie('auth', await this.tokens.issue(account), { httpOnly: true });
			res.locals.payload = { state: 'success' };
		}

		return profile;
	}
}
