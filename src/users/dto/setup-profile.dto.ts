import {
  IsNotEmpty,
  IsString,
  IsOptional,
  IsEnum,
  IsArray,
  Matches,
  MinLength,
  MaxLength,
} from 'class-validator';

export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
  OTHER = 'other',
  PREFER_NOT_TO_SAY = 'prefer_not_to_say',
}

export enum SkillsAndExpertise {
  SURVEYS_AND_RESEARCH = 'Surveys and research',
  IT_AND_TECH_SERVICE = 'IT and Tech service',
  MARKETING_AND_ADVERTISING = 'Marketing and Advertising',
  EDUCATION_AND_TRAINING = 'Education and Training',
  HEALTHCARE_AND_MEDICAL = 'Healthcare and Medical',
  FINANCE_AND_ACCOUNTING = 'Finance and Accounting',
  DESIGN_AND_CREATIVE = 'Design and Creative',
}

export class SetupProfileDto {
  @IsString()
  @IsNotEmpty({ message: 'Username is required' })
  @MinLength(3, { message: 'Username must be at least 3 characters long' })
  @MaxLength(30, { message: 'Username must not exceed 30 characters' })
  @Matches(/^[a-zA-Z0-9_]+$/, {
    message: 'Username can only contain letters, numbers, and underscores',
  })
  username: string;

  @IsString()
  @IsNotEmpty({ message: 'Phone number is required' })
  @Matches(/^\+?[1-9]\d{1,14}$/, {
    message: 'Please provide a valid phone number',
  })
  phoneNumber: string;

  @IsEnum(Gender, { message: 'Invalid gender option' })
  @IsNotEmpty({ message: 'Gender is required' })
  gender: Gender;

  @IsString()
  @IsNotEmpty({ message: 'Occupation is required' })
  @MinLength(2, { message: 'Occupation must be at least 2 characters long' })
  occupation: string;

  @IsArray()
  @IsNotEmpty({ message: 'Skills and expertise are required' })
  @IsEnum(SkillsAndExpertise, {
    each: true,
    message: 'Invalid skill or expertise option',
  })
  skillsAndExpertise: SkillsAndExpertise[];

  @IsString()
  @IsNotEmpty({ message: 'Location is required' })
  @MinLength(2, { message: 'Location must be at least 2 characters long' })
  location: string;
}

