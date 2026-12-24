import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { tutorReplySchema, type TutorReply } from './tutor-reply';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

@Injectable()
export class TutorModel {
  private readonly client: Anthropic | null;
  private readonly model: string;

  constructor(config: ConfigService) {
    const apiKey = config.get<string>('ANTHROPIC_API_KEY');
    this.client = apiKey ? new Anthropic({ apiKey, timeout: 60_000 }) : null;
    this.model = config.get<string>('ANTHROPIC_MODEL') || 'claude-opus-5-6';
  }

  async ask(
    instructions: string,
    messages: ChatMessage[],
  ): Promise<TutorReply> {
    if (!this.client) {
      throw new ServiceUnavailableException(
        'The tutor is offline: ANTHROPIC_API_KEY is not set.',
      );
    }
    const response = await this.client.beta.messages.parse({
      model: this.model,
      max_tokens: 16000,
      system: instructions,
      messages,
      output_config: {
        effort: 'medium',
        format: betaZodOutputFormat(tutorReplySchema),
      },
      // If the model declines a message, another Claude model answers it
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
    });
    if (response.stop_reason !== 'end_turn' || !response.parsed_output) {
      throw new Error(`No usable reply: ${response.stop_reason}`);
    }
    return response.parsed_output;
  }
}
