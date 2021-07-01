import { Module } from '@nestjs/common';
import { DomainsService } from './domains.service';
import { PrismaModule } from '@librebird/prisma';
import { DomainsController } from './domains.controller';

@Module({ controllers: [DomainsController], imports: [ PrismaModule ], providers: [DomainsService] })
export class DomainsModule { }
