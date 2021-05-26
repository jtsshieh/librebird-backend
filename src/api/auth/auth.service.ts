import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import DiscordOauth2 from 'discord-oauth2';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class AuthService {
	oauth = {
		clientID: <string>(this.config.get('oauth.clientID')),
		clientSecret: <string>(this.config.get('oauth.clientSecret')),
		authorisationURL: <string>(this.config.get('oauth.authorisationURL')),
		redirectURI: <string>(this.config.get('oauth.redirectURI')),
	};

	oauthClient = new DiscordOauth2({
		version: 'v8',
		clientId: this.oauth.clientID,
		clientSecret: this.oauth.clientSecret,
		redirectUri: this.oauth.redirectURI,
	});

	constructor(private readonly config: ConfigService, private readonly db: PrismaService, private readonly jwt: JwtService) { }

	async verify(jwt: string) {
		if (!jwt) return null;

		const id = this.jwt.verify(jwt);
		const account = await this.db.account.findFirst({ where: { id, active: true } });

		return account;
	}
}
