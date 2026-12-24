import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { tutorReplySchema, type TutorReply } from './tutor-reply';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

@Injectable()
export class TutorModel {
  private readonly logger = new Logger(TutorModel.name);
  private readonly client: Anthropic | null;
  private readonly model: string;

  constructor(config: ConfigService) {
    const apiKey = config.get<string>('ANTHROPIC_API_KEY');
    this.client = apiKey ? new Anthropic({ apiKey, timeout: 60_000 }) : null;
    this.model = config.get<string>('ANTHROPIC_MODEL') || 'claude-haiku-5-5';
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
    const response = await this.client.messages.parse({
      model: this.model,
      max_tokens: 4000,
      system: instructions,
      messages,
      output_config: {
        effort: 'low',
        format: zodOutputFormat(tutorReplySchema),
      },
    });
    const { input_tokens, output_tokens } = response.usage;
    this.logger.log(
      `${response.model}: ${input_tokens} tokens in, ${output_tokens} out`,
    );
    if (response.stop_reason !== 'end_turn' || !response.parsed_output) {
      throw new Error(`No usable reply: ${response.stop_reason}`);
    }
    return response.parsed_output;
  }
}
