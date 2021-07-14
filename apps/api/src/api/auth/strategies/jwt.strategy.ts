import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-jwt';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtPayload } from '../jwt-payload.interface';
import { PrismaService } from '@librebird/prisma';
import { Request } from 'express';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
	constructor(config: ConfigService, private readonly db: PrismaService) {
		super({
			jwtFromRequest: (req: Request) => req.cookies.auth,
			ignoreExpiration: false,
			secretOrKey: config.get('jwt.secret'),
		});
	}

	async validate(payload: JwtPayload) {
		const user = await this.db.account.findUnique({ where: { id: payload.sub }, include: { security: true } });
		if (!user) throw new UnauthorizedException('You are missing the required authorization to access this endpoint.');
		return user;
	}
}
