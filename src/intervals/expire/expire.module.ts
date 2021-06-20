import { forwardRef, Module } from '@nestjs/common';
import { InfractionsModule } from '../../api/infractions/infractions.module';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({ imports: [PrismaModule, forwardRef(() => InfractionsModule)] })
export class ExpireModule { }
