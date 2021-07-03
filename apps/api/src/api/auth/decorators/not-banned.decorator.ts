import { UseGuards } from '@nestjs/common';
import { NotBannedGuard } from '../guards/not-banned.guard';

export const NotBanned = () => UseGuards(NotBannedGuard);
