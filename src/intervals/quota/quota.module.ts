import { Module } from '@nestjs/common';
import { AccountsService } from 'src/api/accounts/accounts.service';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({ providers: [PrismaService, AccountsService] })
export class QuotaModule { }
