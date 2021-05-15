import { Permission } from '@prisma/client';
import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { AuthService } from './auth.service';

export class AuthGuard implements CanActivate {
  constructor(private auth: AuthService, private reflector: Reflector) { }

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>();

    if (!request.headers.authorization) return false;
    const account = await this.auth.verify(request);

    if (!account || (account.locked && !account.permissions.includes(Permission.ADMINISTRATOR))) return false;

    const roles = this.reflector.get<Permission[]>('roles', context.getHandler());
    if (!roles) return true;

    if (account.permissions.includes(Permission.ADMINISTRATOR)) return true;
    if (roles.includes(Permission.MANAGE_ACCOUNTS) && !account.permissions.includes(Permission.MANAGE_ACCOUNTS)) return false;
    if (roles.includes(Permission.MANAGE_DOMAINS) && !account.permissions.includes(Permission.MANAGE_DOMAINS)) return false;
    if (roles.includes(Permission.MANAGE_MAILBOXES) && !account.permissions.includes(Permission.MANAGE_MAILBOXES)) return false;

    return true;
  }
}
