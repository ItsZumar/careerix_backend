import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop({ default: false })
  isVerified: boolean;

  @Prop({ required: false })
  verificationCode?: string;

  @Prop({ required: false })
  verificationCodeExpires?: Date;

  @Prop({ required: false })
  resetCode?: string;

  @Prop({ required: false })
  resetCodeExpires?: Date;

  @Prop({ required: false, unique: true, sparse: true, trim: true })
  username?: string;

  @Prop({ required: false, trim: true })
  phoneNumber?: string;

  @Prop({ required: false, enum: ['male', 'female', 'other', 'prefer_not_to_say'] })
  gender?: string;

  @Prop({ required: false, trim: true })
  occupation?: string;

  @Prop({ required: false, type: [String] })
  skillsAndExpertise?: string[];

  @Prop({ required: false, trim: true })
  location?: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
