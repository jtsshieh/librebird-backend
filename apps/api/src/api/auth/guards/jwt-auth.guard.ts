import { Permission } from '@prisma/client';
import { ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { AuthGuard } from '@nestjs/passport';
import { Util } from '@librebird/util';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
	constructor(private readonly reflector: Reflector) {
		super();
	}

	async canActivate(context: ExecutionContext) {
		const roles = this.reflector.get<Permission[]>('roles', context.getHandler());

		if (!roles) return true;
		await super.canActivate(context);

		const request = context.switchToHttp().getRequest<Request>();
		const account = request.user;

		if (!account) throw new UnauthorizedException('You are missing the required authorization for this endpoint');

		if (account.locked) throw new ForbiddenException('Your account is locked');
		if (account.security.suspended) throw new ForbiddenException('Your account is suspended');

		if (!Util.hasPermissions(account, roles)) throw new ForbiddenException('You are missing the required permissions to access this endpoint');

		return true;
	}
}
