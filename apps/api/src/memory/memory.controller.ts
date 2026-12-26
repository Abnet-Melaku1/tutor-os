import { Body, Controller, Get, Param, Patch, Query } from '@nestjs/common';
import { parseCorrection } from './correction';
import { MemoryService } from './memory.service';

@Controller('memory')
export class MemoryController {
  constructor(private readonly memory: MemoryService) {}

  @Get(':learnerId')
  recall(@Param('learnerId') learnerId: string) {
    return this.memory.recall(learnerId);
  }

  @Get(':learnerId/note')
  async note(
    @Param('learnerId') learnerId: string,
    @Query('sessionId') sessionId?: string,
  ) {
    return { note: await this.memory.noteFromEarlier(learnerId, sessionId) };
  }

  @Patch(':learnerId/misconceptions/:id')
  correct(
    @Param('learnerId') learnerId: string,
    @Param('id') id: string,
    @Body() body: unknown,
  ) {
    return this.memory.correctMistake(learnerId, id, parseCorrection(body));
  }
}
