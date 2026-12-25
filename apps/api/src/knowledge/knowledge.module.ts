import { Module } from '@nestjs/common';
import { ConceptEmbeddings } from './concept-embeddings';
import { KnowledgeController } from './knowledge.controller';
import { KnowledgeService } from './knowledge.service';
import { TextEmbedder } from './text-embedder';

@Module({
  providers: [KnowledgeService, TextEmbedder, ConceptEmbeddings],
  controllers: [KnowledgeController],
  exports: [KnowledgeService],
})
export class KnowledgeModule {}
