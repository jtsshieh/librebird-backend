import { IsIn, IsISO8601, IsOptional, IsString } from 'class-validator';
import { InfractionType } from '@prisma/client';

export class ListInfractionDto {
	@IsString()
	@IsOptional()
	target?: string;

	@IsString()
	@IsOptional()
	mod?: string;

	@IsIn(Object.keys(InfractionType))
	@IsOptional()
	type?: InfractionType;

	@IsISO8601()
	@IsOptional()
	issuedBefore?: string;

	@IsISO8601()
	@IsOptional()
	issuedAfter?: string;

	@IsISO8601()
	@IsOptional()
	expiresBefore?: string;

	@IsISO8601()
	@IsOptional()
	expiresAfter?: string;
}
