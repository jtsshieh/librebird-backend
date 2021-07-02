import { Account } from '@prisma/client';
import { IsDate, IsNotEmpty, IsString } from 'class-validator';

export class LogUnverifiedDomainDto {
	@IsString()
	name: string;

	@IsNotEmpty()
	owner: Account;

	@IsDate()
	added: Date;
}
