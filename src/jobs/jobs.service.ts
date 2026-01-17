import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateJobDto } from './dto/create-job.dto';
import { Job, JobDocument } from './entities/job.entity';

@Injectable()
export class JobsService {
  constructor(
    @InjectModel(Job.name) private jobModel: Model<JobDocument>,
  ) {}

  async create(createJobDto: CreateJobDto, userId?: string) {
    try {
      // Validate salary range if both min and max are provided
      if (createJobDto.salaryMin && createJobDto.salaryMax) {
        if (createJobDto.salaryMin > createJobDto.salaryMax) {
          throw new BadRequestException(
            'Minimum salary cannot be greater than maximum salary',
          );
        }
      }

      const jobData = {
        ...createJobDto,
        postedBy: userId,
        isActive: createJobDto.isActive !== undefined ? createJobDto.isActive : true,
      };

      const createdJob = new this.jobModel(jobData);
      const savedJob = await createdJob.save();

      return {
        success: true,
        message: 'Job created successfully',
        data: savedJob,
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Failed to create job: ' + error.message,
      );
    }
  }

  async findAll() {
    try {
      const jobs = await this.jobModel
        .find({ isActive: true })
        .sort({ createdAt: -1 })
        .exec();
      return {
        success: true,
        data: jobs,
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to fetch jobs: ' + error.message,
      );
    }
  }

  async findOne(id: string) {
    try {
      const job = await this.jobModel.findById(id).exec();
      if (!job) {
        throw new NotFoundException(`Job with ID ${id} not found`);
      }
      return {
        success: true,
        data: job,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Failed to fetch job: ' + error.message,
      );
    }
  }
}

