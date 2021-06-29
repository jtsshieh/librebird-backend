import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AccountsService } from '../../accounts/accounts.service';
import { JwtPayload } from '../jwt-payload.interface';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
	constructor(readonly config: ConfigService, private readonly accounts: AccountsService) {
		super({
			jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
			ignoreExpiration: false,
			secretOrKey: config.get('web.jwtSecret'),
		});
	}

	async validate(payload: JwtPayload) {
		const user = await this.accounts.find(payload.sub);
		if (!user) throw new UnauthorizedException('You are missing the required authorization to access this endpoint.');
		return user;
	}
}
