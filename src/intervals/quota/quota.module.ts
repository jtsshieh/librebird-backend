import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { AccountsModule } from '../../api/accounts/accounts.module';

@Module({ imports: [PrismaModule, AccountsModule] })
export class QuotaModule { }
