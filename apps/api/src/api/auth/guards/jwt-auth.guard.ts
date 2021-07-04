import { Permission } from '@prisma/client';
import { ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
	private readonly errors = {
		unauthenticated: 'This endpoint requires authentication.',
		unauthorized: 'You are missing the required permissions to access this endpoint.',
		accountLocked: 'Your account is locked.',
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
		if (!account) throw new UnauthorizedException(this.errors.unauthenticated);

		if (account.locked && !account.permissions.includes(Permission.ADMINISTRATOR)) throw new UnauthorizedException(this.errors.accountLocked);
		if (account.permissions.includes(Permission.ADMINISTRATOR)) return true;

		if (roles.includes(Permission.ADMINISTRATOR)) throw new UnauthorizedException(this.errors.unauthorized);
		if (roles.includes(Permission.MANAGE_ACCOUNTS) && !account.permissions.includes(Permission.MANAGE_ACCOUNTS)) throw new UnauthorizedException(this.errors.unauthorized);
		if (roles.includes(Permission.MANAGE_DOMAINS) && !account.permissions.includes(Permission.MANAGE_DOMAINS)) throw new UnauthorizedException(this.errors.unauthorized);
		if (roles.includes(Permission.MANAGE_MAILBOXES) && !account.permissions.includes(Permission.MANAGE_MAILBOXES)) throw new UnauthorizedException(this.errors.unauthorized);

		return true;
	}
}
