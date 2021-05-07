import { IsNotEmpty, MaxLength } from 'class-validator';

export class OnboardingDto {
  @MaxLength(12, { message: 'Your username may not exceed 12 characters.' })
  @IsNotEmpty({ message: 'Please specify a username.' })
  username: string;
}
