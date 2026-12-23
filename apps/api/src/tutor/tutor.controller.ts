import { Body, Controller, Get, HttpCode, Param, Post } from '@nestjs/common';
import { parseChatRequest, parseNewSession } from './chat-request';
import { TutorService } from './tutor.service';

@Controller('tutor')
export class TutorController {
  constructor(private readonly tutorService: TutorService) {}

  @Post('sessions')
  async startSession(@Body() body: unknown) {
    return this.tutorService.startSession(parseNewSession(body).learnerId);
  }

  @Post('chat')
  @HttpCode(200)
  async chat(@Body() body: unknown) {
    return this.tutorService.processTurn(parseChatRequest(body));
  }

  @Get('history/:sessionId')
  getHistory(@Param('sessionId') sessionId: string) {
    return this.tutorService.getHistory(sessionId);
  }
}
