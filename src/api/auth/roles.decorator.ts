import { Permission } from '@prisma/client';
import { SetMetadata } from '@nestjs/common';

export const Roles = (...roles: Permission[]) => SetMetadata('roles', roles);
