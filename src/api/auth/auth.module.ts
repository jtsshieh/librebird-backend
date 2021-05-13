import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import ms from 'ms';
import { BotService } from 'src/bot/bot.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { AccountsService } from '../accounts/accounts.service';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  controllers: [AuthController],
  providers: [AuthService, AccountsService, PrismaService, BotService],
  imports: [
    JwtModule.registerAsync({
      useFactory: (config: ConfigService) => ({
        secret: config.get('jwtSecret'),
        signOptions: {
          expiresIn: ms('1 week'),
          issuer: 'Librebird Web Trust and Authentication Module',
          algorithm: 'ES384',
        },
      }),
      imports: [ConfigModule],
      inject: [ConfigService],
    }),
  ],
  exports: [AuthService],
})
export class AuthModule { }
