import { forwardRef, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import ms from 'ms';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AccountsModule } from '../accounts/accounts.module';
import { PrismaModule } from '../../prisma/prisma.module';
import { AuthGuard } from './auth.guard';
@Module({
	controllers: [AuthController],
	providers: [AuthService, AuthGuard],
	imports: [
		forwardRef(() => AccountsModule),
		PrismaModule,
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
	exports: [AuthService, AuthGuard],
})
export class AuthModule { }
