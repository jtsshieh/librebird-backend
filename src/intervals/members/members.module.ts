import { Module } from '@nestjs/common';
import { MembersInterval } from './members.interval';

@Module({ providers: [MembersInterval] })
export class MembersModule { }
