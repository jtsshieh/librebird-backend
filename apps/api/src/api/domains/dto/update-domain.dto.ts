import { IsOptional, IsString } from 'class-validator';

export class UpdateDomainDto {
	@IsString()
	ownerId: string;
}
