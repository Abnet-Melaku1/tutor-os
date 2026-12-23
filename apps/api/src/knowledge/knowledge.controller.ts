import { Controller, Get, Param } from '@nestjs/common';
import { KnowledgeService } from './knowledge.service';

@Controller('knowledge')
export class KnowledgeController {
  constructor(private readonly knowledgeService: KnowledgeService) {}

  @Get('queue/:learnerId')
  getQueue(@Param('learnerId') learnerId: string) {
    return this.knowledgeService.getReviewQueue(learnerId);
  }

  @Get('map/:learnerId')
  getMap(@Param('learnerId') learnerId: string) {
    return this.knowledgeService.getKnowledgeMap(learnerId);
  }
}
