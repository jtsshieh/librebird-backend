import { Module } from '@nestjs/common';
import { PrismaService } from 'src/prisma';
import { AccountsService } from '../accounts/accounts.service';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  controllers: [AuthController],
  providers: [AuthService, PrismaService, AccountsService],
})
export class AuthModule { }
