import { Permission } from '@prisma/client';
import { ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { AuthGuard } from '@nestjs/passport';
import { hasPermission } from '@librebird/util';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
	private readonly errors = {
		unauthenticated: 'This endpoint requires authentication.',
		unauthorized: 'You are missing the required permissions to access this endpoint.',
		accountLocked: 'Your account is locked.',
		accountBanned: 'Your account is banned.',
	};

	constructor(private readonly reflector: Reflector) {
		super();
	}

	async canActivate(context: ExecutionContext) {
		const roles = this.reflector.get<Permission[]>('roles', context.getHandler());

		if (!roles) return true;
		await super.canActivate(context);

		const request = context.switchToHttp().getRequest<Request>();
		const account = request.user;

		// Make sure the user is authenticated
		if (!account) throw new UnauthorizedException(this.errors.unauthenticated);

		// Disallow locked and banned users
		if (account.locked) throw new ForbiddenException(this.errors.accountLocked);
		if (account.banned) throw new ForbiddenException(this.errors.accountBanned);

		if (!hasPermission(account, ...roles)) throw new ForbiddenException(this.errors.unauthorized);

		return true;
	}
}
