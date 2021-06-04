import { IsDateString, IsOptional, IsString } from 'class-validator';

export class UpdateInfractionDto {
	@IsString()
	@IsOptional()
	reason?: string;

	@IsDateString()
	@IsOptional()
	expiryDate?: Date;
}
