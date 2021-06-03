import { HttpStatus, Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Profile, Strategy } from 'passport-discord';
import { AccountsService } from '../../accounts/accounts.service';
import { AuthService } from '../auth.service';
import { Request } from 'express';

@Injectable()
export class DiscordStrategy extends PassportStrategy(Strategy) {
	constructor(private authService: AuthService, private accountsService: AccountsService) {
		super({
			passReqToCallback: true,
			clientID: authService.oauth.clientID,
			clientSecret: authService.oauth.clientSecret,
			callbackURL: authService.oauth.redirectURI,
			scope: ['identify', 'email'],
		});
	}

	async validate(req: Request, accessToken: string, refreshToken: string, profile: Profile) {
		const account = await this.accountsService.findByDiscordId(profile.id);

		if (!account) {
			req.res.cookie('access_token', accessToken);
			req.res.locals.redirect = '/onboarding';
			return profile;
		}
		req.res.header('Authorization', await this.authService.login(account));
		req.res.locals.redirect = '/dashboard';
		return profile;
	}
}
