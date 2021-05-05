import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthController } from './api/auth';
import { PrismaService } from './api/prisma';
import { config } from '.';


@Module({
  controllers: [AuthController],
  providers: [PrismaService],
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [() => config],
    }),
  ],
})
export default class AppModule { }
