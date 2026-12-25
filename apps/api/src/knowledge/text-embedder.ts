import { join } from 'node:path';
import type { FeatureExtractionPipeline } from '@huggingface/transformers';
import { Injectable, Logger } from '@nestjs/common';

// Not a setting: another model gives other numbers, so changing it means
// changing the size of Concept.embedding and filling the column again.
const MODEL = 'Xenova/all-MiniLM-L6-v2';
const REVISION = '751bff37182d3f1213fa05d7196b954e230abad9';

/** Turns text into numbers that are close together when meanings are close. */
@Injectable()
export class TextEmbedder {
  private readonly logger = new Logger(TextEmbedder.name);
  private model?: Promise<FeatureExtractionPipeline>;

  async embed(texts: string[]): Promise<number[][]> {
    if (texts.length === 0) return [];
    this.model ??= this.load();
    const model = await this.model;
    const output = await model(texts, { pooling: 'mean', normalize: true });
    return output.tolist() as number[][];
  }

  private async load(): Promise<FeatureExtractionPipeline> {
    try {
      // Imported on first use, so the API still starts if the library can't load
      const { pipeline } = await import('@huggingface/transformers');
      const model = await pipeline('feature-extraction', MODEL, {
        revision: REVISION,
        dtype: 'q8',
        cache_dir: join(process.cwd(), '.cache', 'models'),
      });
      this.logger.log(`Loaded ${MODEL}`);
      return model;
    } catch (err) {
      // Forget the failure, so the next call tries again
      this.model = undefined;
      throw err;
    }
  }
}
