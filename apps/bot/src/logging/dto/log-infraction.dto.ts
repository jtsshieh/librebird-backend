import { Account, Infraction } from '@prisma/client';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class LogInfractionDto {
	@IsNotEmpty()
	target: Account;

	@IsNotEmpty()
	mod: Account;

	@IsNotEmpty()
	infraction: Infraction;

	@IsString()
	@IsOptional()
	reason?: string;

	@IsNumber()
	@IsOptional()
	expiration?: number;
}
