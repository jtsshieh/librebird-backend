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
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import DiscordOauth2 from 'discord-oauth2';
import { Account } from '@prisma/client';
import { JwtPayload } from './jwt-payload.interface';

@Injectable()
export class AuthService {
	readonly oauth: {
		clientID: string;
		clientSecret: string;
		redirectURI: string;
	};

	readonly oauthClient: DiscordOauth2;

	constructor(private readonly config: ConfigService, private readonly jwt: JwtService) {
		this.oauth = {
			clientID: this.config.get('oauth.clientId') as string,
			clientSecret: this.config.get('oauth.clientSecret') as string,
			redirectURI: this.config.get('oauth.redirectUri') as string,
		};
		this.oauthClient = new DiscordOauth2({
			version: 'v8',
			clientId: this.oauth.clientID,
			clientSecret: this.oauth.clientSecret,
			redirectUri: this.oauth.redirectURI,
		});
	}

	async login(account: Account) {
		const payload: JwtPayload = { sub: account.id };
		return await this.jwt.signAsync(payload);
	}
}
