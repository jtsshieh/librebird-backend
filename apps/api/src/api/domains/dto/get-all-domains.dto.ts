import { IsOptional, IsString } from 'class-validator';

export class GetAllDomainsDto {
	@IsString()
	@IsOptional()
	owner?: string;
}
