import { IsDateString, IsIn, IsNumberString, IsOptional, IsString } from 'class-validator';
import { InfractionType } from '@prisma/client';
import { Type } from 'class-transformer';

export class ListInfractionDto {
	@IsString()
	@IsOptional()
	targetId?: string;

	@IsString()
	@IsOptional()
	modId?: string;

	@IsIn(Object.keys(InfractionType))
	@IsOptional()
	type?: InfractionType;

	@IsDateString()
	@IsOptional()
	issuedBefore?: string;

	@IsDateString()
	@IsOptional()
	issuedAfter?: string;

	@IsDateString()
	@IsOptional()
	expiresBefore?: string;

	@IsDateString()
	@IsOptional()
	expiresAfter?: string;
}
