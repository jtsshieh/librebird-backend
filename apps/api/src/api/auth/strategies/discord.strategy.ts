import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Profile, Strategy } from 'passport-discord';
import { AccountsService } from '../../accounts/accounts.service';
import { AuthService } from '../auth.service';
import { Request, Response } from 'express';

@Injectable()
export class DiscordStrategy extends PassportStrategy(Strategy) {
	constructor(private readonly auth: AuthService, private readonly accounts: AccountsService) {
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
			res.locals.payload = { type: 'onboarding', accessToken: accessToken };
		} else {
			res.cookie('auth', await this.auth.login(account), { httpOnly: true });
			res.locals.payload = { type: 'success' };
		}

		return profile;
	}
}
