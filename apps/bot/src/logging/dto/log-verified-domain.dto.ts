import { IsDate, IsNotEmpty, IsString } from 'class-validator';
import { Account } from '@prisma/client';

export class LogVerifiedDomainDto {
	@IsString()
	name: string;

	@IsNotEmpty()
	owner: Account;

	@IsDate()
	created: Date;
}
