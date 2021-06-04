import { Permission } from '@prisma/client';
import { ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { AuthService } from './auth.service';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
	constructor(private auth: AuthService, private reflector: Reflector) {
		super();
	}

	async canActivate( context: ExecutionContext) {
		const roles = this.reflector.get<Permission[]>('roles', context.getHandler());

		if (!roles) return true;

		if (! await super.canActivate(context)) return false;

		const request = context.switchToHttp().getRequest<Request>();
		const account = request.user;


		if (!account || (account.locked && !account.permissions.includes(Permission.ADMINISTRATOR))) return false;
		if (account.permissions.includes(Permission.ADMINISTRATOR)) return true;

		if (roles.includes(Permission.ADMINISTRATOR)) return false;
		if (roles.includes(Permission.MANAGE_ACCOUNTS) && !account.permissions.includes(Permission.MANAGE_ACCOUNTS)) return false;
		if (roles.includes(Permission.MANAGE_DOMAINS) && !account.permissions.includes(Permission.MANAGE_DOMAINS)) return false;
		if (roles.includes(Permission.MANAGE_MAILBOXES) && !account.permissions.includes(Permission.MANAGE_MAILBOXES)) return false;

		return true;
	}
}
