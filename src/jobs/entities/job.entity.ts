import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type JobDocument = Job & Document;

@Schema({ timestamps: true })
export class Job {
  @Prop({ required: true, trim: true })
  jobTitle: string;

  @Prop({ required: true, trim: true })
  companyName: string;

  @Prop({ required: true, enum: ['Full-Time', 'Part-Time', 'Contract', 'Internship', 'Freelance'] })
  jobType: string;

  @Prop({ required: true, trim: true })
  location: string;

  @Prop({ required: false })
  salaryMin?: number;

  @Prop({ required: false })
  salaryMax?: number;

  @Prop({ required: false, trim: true })
  salaryCurrency?: string;

  @Prop({ required: false, trim: true })
  salaryRange?: string;

  @Prop({ required: false, trim: true })
  workSchedule?: string;

  @Prop({ required: false, trim: true })
  description?: string;

  @Prop({ required: false, type: [String] })
  requirements?: string[];

  @Prop({ required: false, type: [String] })
  responsibilities?: string[];

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ required: false })
  postedBy?: string; // User ID who posted the job
}

export const JobSchema = SchemaFactory.createForClass(Job);

