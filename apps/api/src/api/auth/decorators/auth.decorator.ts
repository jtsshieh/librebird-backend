import { Permission } from '@prisma/client';
import { SetMetadata } from '@nestjs/common';

export const Auth = (...roles: Permission[]) => SetMetadata('roles', roles);
