import { IsLowercase, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class OnboardingDto {
	@IsLowercase({ message: 'Your username must be all lowercase.' })
	@MaxLength(12, { message: 'Your username may not exceed 12 characters.' })
	@IsNotEmpty({ message: 'Please specify a username.' })
	username: string;

	@IsString({ message: 'Your ping must be a string' })
	@IsNotEmpty({ message: 'Please specify a pin.' })
	pin: string;
}
