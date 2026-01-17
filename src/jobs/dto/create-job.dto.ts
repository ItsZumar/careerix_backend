import {
  IsNotEmpty,
  IsString,
  IsEnum,
  IsOptional,
  IsNumber,
  IsArray,
  IsBoolean,
  Min,
} from 'class-validator';

export enum JobType {
  FULL_TIME = 'Full-Time',
  PART_TIME = 'Part-Time',
  CONTRACT = 'Contract',
  INTERNSHIP = 'Internship',
  FREELANCE = 'Freelance',
}

export class CreateJobDto {
  @IsString()
  @IsNotEmpty({ message: 'Job title is required' })
  jobTitle: string;

  @IsString()
  @IsNotEmpty({ message: 'Company name is required' })
  companyName: string;

  @IsEnum(JobType, { message: 'Job type must be one of: Full-Time, Part-Time, Contract, Internship, Freelance' })
  @IsNotEmpty({ message: 'Job type is required' })
  jobType: JobType;

  @IsString()
  @IsNotEmpty({ message: 'Location is required' })
  location: string;

  @IsOptional()
  @IsNumber()
  @Min(0, { message: 'Minimum salary must be a positive number' })
  salaryMin?: number;

  @IsOptional()
  @IsNumber()
  @Min(0, { message: 'Maximum salary must be a positive number' })
  salaryMax?: number;

  @IsOptional()
  @IsString()
  salaryCurrency?: string;

  @IsOptional()
  @IsString()
  salaryRange?: string;

  @IsOptional()
  @IsString()
  workSchedule?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  requirements?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  responsibilities?: string[];

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

