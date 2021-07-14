import { Action } from '@prisma/client';
import { IsIn, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateInfractionDto {
	@IsString()
	targetId: string;

	@IsString()
	modId: string;

	@IsIn(Object.keys(Action))
	type: Action;

	@IsString()
	@IsOptional()
	reason?: string;

	@IsNumber()
	@IsOptional()
	duration?: number;
}
