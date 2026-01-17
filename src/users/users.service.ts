import {
  Injectable,
  ConflictException,
  InternalServerErrorException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { SignupDto } from './dto/signup.dto';
import { SetupProfileDto } from './dto/setup-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { User, UserDocument } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
  ) {}

  async signup(signupDto: SignupDto) {
    const { email, password } = signupDto;

    // Normalize email to lowercase
    const normalizedEmail = email.toLowerCase().trim();

    // Check if user already exists
    const existingUser = await this.userModel.findOne({
      email: normalizedEmail,
    });
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Generate 4-digit verification code
    const verificationCode = Math.floor(1000 + Math.random() * 9000).toString();
    const verificationCodeExpires = new Date();
    verificationCodeExpires.setMinutes(
      verificationCodeExpires.getMinutes() + 15,
    ); // 15 minutes expiry

    // Create new user
    try {
      const newUser = new this.userModel({
        email: normalizedEmail,
        password: hashedPassword,
        verificationCode,
        verificationCodeExpires,
        isVerified: false,
      });

      const savedUser = await newUser.save();

      // Generate JWT token
      const payload = { sub: savedUser._id.toString(), email: savedUser.email };
      const accessToken = this.jwtService.sign(payload);

      // Return user without password
      const { password: _, ...userWithoutPassword } = savedUser.toObject();
      return {
        accessToken,
        user: userWithoutPassword,
        verificationCode:
          process.env.NODE_ENV === 'development' ? verificationCode : undefined,
        message:
          process.env.NODE_ENV === 'production'
            ? 'Please check your email to verify your account'
            : 'Account created successfully. Use the verificationCode to verify your email.',
      };
    } catch (error) {
      if (error.code === 11000) {
        throw new ConflictException('User with this email already exists');
      }
      throw new InternalServerErrorException('Failed to create user');
    }
  }

  create(createUserDto: CreateUserDto) {
    return 'This action adds a new user';
  }

  findAll() {
    return `This action returns all users`;
  }

  findOne(id: number) {
    return `This action returns a #${id} user`;
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    return `This action updates a #${id} user`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }

  async setupProfile(userId: string, setupProfileDto: SetupProfileDto) {
    const { username, phoneNumber, gender, occupation, skillsAndExpertise, location } =
      setupProfileDto;

    // Find user by ID
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if username is already taken by another user
    const existingUsername = await this.userModel.findOne({
      username: username.toLowerCase().trim(),
      _id: { $ne: userId },
    });
    if (existingUsername) {
      throw new ConflictException('Username is already taken');
    }

    // Check if phone number is already taken by another user
    const existingPhone = await this.userModel.findOne({
      phoneNumber: phoneNumber.trim(),
      _id: { $ne: userId },
    });
    if (existingPhone) {
      throw new ConflictException('Phone number is already registered');
    }

    // Update user profile
    try {
      user.username = username.toLowerCase().trim();
      user.phoneNumber = phoneNumber.trim();
      user.gender = gender;
      user.occupation = occupation.trim();
      user.skillsAndExpertise = skillsAndExpertise;
      user.location = location.trim();

      const updatedUser = await user.save();

      // Return user without password
      const { password: _, ...userWithoutPassword } = updatedUser.toObject();
      return {
        message: 'Profile setup completed successfully',
        user: userWithoutPassword,
      };
    } catch (error) {
      if (error.code === 11000) {
        if (error.keyPattern?.username) {
          throw new ConflictException('Username is already taken');
        }
        if (error.keyPattern?.phoneNumber) {
          throw new ConflictException('Phone number is already registered');
        }
      }
      throw new InternalServerErrorException('Failed to update profile');
    }
  }

  async updateProfile(userId: string, updateProfileDto: UpdateProfileDto) {
    // Find user by ID
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const {
      username,
      email,
      password,
      phoneNumber,
      gender,
      occupation,
    } = updateProfileDto;

    // Check for duplicate username if username is being updated
    if (username) {
      const existingUsername = await this.userModel.findOne({
        username: username.toLowerCase().trim(),
        _id: { $ne: userId },
      });
      if (existingUsername) {
        throw new ConflictException('Username is already taken');
      }
      user.username = username.toLowerCase().trim();
    }

    // Check for duplicate email if email is being updated
    if (email) {
      const normalizedEmail = email.toLowerCase().trim();
      const existingEmail = await this.userModel.findOne({
        email: normalizedEmail,
        _id: { $ne: userId },
      });
      if (existingEmail) {
        throw new ConflictException('Email is already registered');
      }
      user.email = normalizedEmail;
    }

    // Hash password if password is being updated
    if (password) {
      const saltRounds = 10;
      user.password = await bcrypt.hash(password, saltRounds);
    }

    // Update phone number if provided
    if (phoneNumber) {
      const existingPhone = await this.userModel.findOne({
        phoneNumber: phoneNumber.trim(),
        _id: { $ne: userId },
      });
      if (existingPhone) {
        throw new ConflictException('Phone number is already registered');
      }
      user.phoneNumber = phoneNumber.trim();
    }

    // Update gender if provided
    if (gender) {
      user.gender = gender;
    }

    // Update occupation if provided
    if (occupation) {
      user.occupation = occupation.trim();
    }

    // Save updated user
    try {
      const updatedUser = await user.save();

      // Return user without password
      const { password: _, ...userWithoutPassword } = updatedUser.toObject();
      return {
        message: 'Profile updated successfully',
        user: userWithoutPassword,
      };
    } catch (error) {
      if (error.code === 11000) {
        if (error.keyPattern?.username) {
          throw new ConflictException('Username is already taken');
        }
        if (error.keyPattern?.email) {
          throw new ConflictException('Email is already registered');
        }
        if (error.keyPattern?.phoneNumber) {
          throw new ConflictException('Phone number is already registered');
        }
      }
      throw new InternalServerErrorException('Failed to update profile');
    }
  }
}
