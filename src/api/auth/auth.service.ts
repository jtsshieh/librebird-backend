import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import DiscordOauth2 from 'discord-oauth2';
import { Account } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { JwtPayload } from './jwt-payload.interface';

@Injectable()
export class AuthService {
	oauth = {
		clientID: this.config.get<string>('oauth.clientID'),
		clientSecret: this.config.get<string>('oauth.clientSecret'),
		redirectURI: this.config.get<string>('oauth.redirectURI'),
	};

	oauthClient = new DiscordOauth2({
		version: 'v8',
		clientId: this.oauth.clientID,
		clientSecret: this.oauth.clientSecret,
		redirectUri: this.oauth.redirectURI,
	});

	constructor(private readonly config: ConfigService, private readonly db: PrismaService, private readonly jwt: JwtService) { }

	async login(account: Account) {
		const payload: JwtPayload = { sub: account.id };
		return await this.jwt.signAsync(payload);
	}
}
