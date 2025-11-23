import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { ResendVerificationDto } from './dto/resend-verification.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { User, UserDocument } from '../users/entities/user.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
  ) {}

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    // Normalize email to lowercase
    const normalizedEmail = email.toLowerCase().trim();

    // Find user by email
    const user = await this.userModel.findOne({ email: normalizedEmail });
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Generate JWT token
    const payload = { sub: user._id.toString(), email: user.email };
    const accessToken = this.jwtService.sign(payload);

    // Return user without password
    const { password: _, ...userWithoutPassword } = user.toObject();

    return {
      accessToken,
      user: userWithoutPassword,
    };
  }

  async generateToken(user: UserDocument) {
    const payload = { sub: user._id.toString(), email: user.email };
    return this.jwtService.sign(payload);
  }

  async verifyEmail(verifyEmailDto: VerifyEmailDto) {
    const { email, otpCode } = verifyEmailDto;

    // Normalize email to lowercase
    const normalizedEmail = email.toLowerCase().trim();

    // Find user by email and verification code
    const user = await this.userModel.findOne({
      email: normalizedEmail,
      verificationCode: otpCode,
      verificationCodeExpires: { $gt: new Date() },
    });

    if (!user) {
      throw new BadRequestException('Invalid or expired verification code');
    }

    // Check if already verified
    if (user.isVerified) {
      throw new BadRequestException('Email is already verified');
    }

    // Update user to verified
    user.isVerified = true;
    user.verificationCode = null as any;
    user.verificationCodeExpires = null as any;
    await user.save();

    return {
      message: 'Email verified successfully',
      user: {
        email: user.email,
        isVerified: user.isVerified,
      },
    };
  }

  async resendVerificationEmail(resendVerificationDto: ResendVerificationDto) {
    const { email } = resendVerificationDto;
    const normalizedEmail = email.toLowerCase().trim();

    // Find user by email
    const user = await this.userModel.findOne({ email: normalizedEmail });
    if (!user) {
      // Don't reveal if user exists for security
      return {
        message:
          'If the email exists, a verification email has been sent.',
      };
    }

    // Check if already verified
    if (user.isVerified) {
      throw new BadRequestException('Email is already verified');
    }

    // Generate new 4-digit verification code
    const verificationCode = Math.floor(1000 + Math.random() * 9000).toString();
    const verificationCodeExpires = new Date();
    verificationCodeExpires.setMinutes(verificationCodeExpires.getMinutes() + 15); // 15 minutes expiry

    // Update user with new code
    user.verificationCode = verificationCode;
    user.verificationCodeExpires = verificationCodeExpires;
    await user.save();

    // In a real application, you would send an email here
    // For now, we'll return the code (remove this in production)
    return {
      message:
        'If the email exists, a verification code has been sent.',
      // Remove this in production - only for development/testing
      verificationCode: process.env.NODE_ENV === 'development' ? verificationCode : undefined,
    };
  }

  async forgotPassword(forgotPasswordDto: ForgotPasswordDto) {
    const { email } = forgotPasswordDto;
    const normalizedEmail = email.toLowerCase().trim();

    // Find user by email
    const user = await this.userModel.findOne({ email: normalizedEmail });
    if (!user) {
      // Don't reveal if user exists for security
      return {
        message:
          'If the email exists, a password reset code has been sent.',
      };
    }

    // Generate 4-digit reset code
    const resetCode = Math.floor(1000 + Math.random() * 9000).toString();
    const resetCodeExpires = new Date();
    resetCodeExpires.setMinutes(resetCodeExpires.getMinutes() + 15); // 15 minutes expiry

    // Update user with reset code
    user.resetCode = resetCode;
    user.resetCodeExpires = resetCodeExpires;
    await user.save();

    // In a real application, you would send an email here
    // For now, we'll return the code (remove this in production)
    return {
      message:
        'If the email exists, a password reset code has been sent.',
      // Remove this in production - only for development/testing
      resetCode: process.env.NODE_ENV === 'development' ? resetCode : undefined,
    };
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    const { email, otpCode, newPassword } = resetPasswordDto;

    // Normalize email to lowercase
    const normalizedEmail = email.toLowerCase().trim();

    // Find user by email and reset code
    const user = await this.userModel.findOne({
      email: normalizedEmail,
      resetCode: otpCode,
      resetCodeExpires: { $gt: new Date() },
    });

    if (!user) {
      throw new BadRequestException('Invalid or expired reset code');
    }

    // Hash new password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update user password and clear reset code
    user.password = hashedPassword;
    user.resetCode = null as any;
    user.resetCodeExpires = null as any;
    await user.save();

    return {
      message: 'Password reset successfully',
    };
  }
}

