import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Length,
  Matches,
} from 'class-validator';

export class VerifyEmailDto {
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @IsNotEmpty({ message: 'Email is required' })
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'Verification code is required' })
  @Length(4, 4, { message: 'Verification code must be exactly 4 digits' })
  @Matches(/^\d{4}$/, { message: 'Verification code must be 4 digits' })
  otpCode: string;
}

