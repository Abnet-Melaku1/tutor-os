import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { parseTutorReply, type TutorReply } from './tutor-reply';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

@Injectable()
export class TutorModel {
  private readonly client: OpenAI | null;
  private readonly model: string;

  constructor(config: ConfigService) {
    const apiKey = config.get<string>('OPENAI_API_KEY');
    this.client = apiKey ? new OpenAI({ apiKey }) : null;
    this.model = config.get<string>('OPENAI_MODEL') || 'gpt-4o';
  }

  async ask(
    instructions: string,
    messages: ChatMessage[],
  ): Promise<TutorReply> {
    if (!this.client) {
      throw new ServiceUnavailableException(
        'The tutor is offline: OPENAI_API_KEY is not set.',
      );
    }
    const response = await this.client.chat.completions.create({
      model: this.model,
      response_format: { type: 'json_object' },
      messages: [{ role: 'system', content: instructions }, ...messages],
    });
    return parseTutorReply(response.choices[0]?.message.content ?? '');
  }
}
