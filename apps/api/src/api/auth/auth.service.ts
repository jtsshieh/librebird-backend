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
