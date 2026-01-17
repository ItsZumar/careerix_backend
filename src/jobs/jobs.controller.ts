import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  UseGuards,
  Request,
} from '@nestjs/common';
import { JobsService } from './jobs.service';
import { CreateJobDto } from './dto/create-job.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('jobs')
export class JobsController {
  constructor(private readonly jobsService: JobsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard)
  async create(@Request() req, @Body() createJobDto: CreateJobDto) {
    // Get user ID from JWT token payload
    const userId = req.user._id || req.user.sub || req.user.id;
    return this.jobsService.create(createJobDto, userId);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async findAll() {
    return this.jobsService.findAll();
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: string) {
    return this.jobsService.findOne(id);
  }
}

