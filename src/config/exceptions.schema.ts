import { IsString } from 'class-validator';

export class ExceptionsSchema {
	@IsString()
	id: string;

	@IsString()
	token: string;
}
