import { Controller, Post, Get, Param, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { Express } from 'express';
import { KnowledgeService } from './knowledge.service';

@Controller('knowledge')
export class KnowledgeController {
  constructor(
    @InjectQueue('curriculum') private curriculumQueue: Queue,
    private readonly knowledgeService: KnowledgeService
  ) {}

  @Get('queue/:learnerId')
  async getQueue(@Param('learnerId') learnerId: string) {
    return this.knowledgeService.getReviewQueue(learnerId);
  }

  @Get('map/:learnerId')
  async getMap(@Param('learnerId') learnerId: string) {
    return this.knowledgeService.getKnowledgeMap(learnerId);
  }

  @Get('memory/:learnerId')
  async getMemory(@Param('learnerId') learnerId: string) {
    return this.knowledgeService.getMemoryVault(learnerId);
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadCurriculum(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No file provided');
    }
    
    // Add file to the BullMQ processing queue
    const job = await this.curriculumQueue.add('process-file', {
      filename: file.originalname,
      size: file.size,
      mimetype: file.mimetype,
    });
    
    return {
      message: 'File queued for processing',
      jobId: job.id,
      filename: file.originalname,
    };
  }
}
