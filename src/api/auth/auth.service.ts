import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma';

@Injectable()
export default class AuthService {
  constructor(private db: PrismaService) { }
}
