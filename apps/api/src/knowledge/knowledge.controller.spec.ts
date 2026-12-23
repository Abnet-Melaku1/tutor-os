import { getQueueToken } from '@nestjs/bullmq';
import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { KnowledgeController } from './knowledge.controller';
import { KnowledgeService } from './knowledge.service';

describe('KnowledgeController', () => {
  const queue = { add: jest.fn() };
  let controller: KnowledgeController;

  beforeEach(async () => {
    jest.resetAllMocks();
    const module = await Test.createTestingModule({
      controllers: [KnowledgeController],
      providers: [
        { provide: getQueueToken('curriculum'), useValue: queue },
        { provide: KnowledgeService, useValue: {} },
      ],
    }).compile();
    controller = module.get(KnowledgeController);
  });

  it('rejects an upload without a file and queues nothing', async () => {
    const missing = undefined as unknown as Express.Multer.File;

    await expect(controller.uploadCurriculum(missing)).rejects.toThrow(
      BadRequestException,
    );
    expect(queue.add).not.toHaveBeenCalled();
  });
});
