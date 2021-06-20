import { Module } from '@nestjs/common';
import { ExpireModule } from './expire/expire.module';
import { MembersModule } from './members/members.module';

@Module({ imports: [MembersModule, ExpireModule] })
export class IntervalsModule { }
