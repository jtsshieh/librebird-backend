import { IsDate, IsOptional, IsString } from 'class-validator';

export class UpdateInfractionDto {
	@IsString()
	@IsOptional()
	reason?: string;

	@IsDate()
	@IsOptional()
	expiration?: Date;
}
