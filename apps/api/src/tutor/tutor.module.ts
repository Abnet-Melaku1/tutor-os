import { Module } from '@nestjs/common';
import { KnowledgeModule } from '../knowledge/knowledge.module';
import { MemoryModule } from '../memory/memory.module';
import { TutorModel } from './tutor-model';
import { TutorController } from './tutor.controller';
import { TutorService } from './tutor.service';

@Module({
  imports: [KnowledgeModule, MemoryModule],
  providers: [TutorService, TutorModel],
  controllers: [TutorController],
})
export class TutorModule {}
