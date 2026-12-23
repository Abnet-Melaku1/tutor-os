import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TutorController } from './tutor.controller';
import { TutorService } from './tutor.service';

describe('TutorController', () => {
  const tutor = { processTurn: jest.fn() };
  let controller: TutorController;

  beforeEach(async () => {
    jest.resetAllMocks();
    const module = await Test.createTestingModule({
      controllers: [TutorController],
      providers: [{ provide: TutorService, useValue: tutor }],
    }).compile();
    controller = module.get(TutorController);
  });

  it('rejects an empty message without calling the tutor', async () => {
    await expect(
      controller.chat({ sessionId: 's', learnerId: 'l', message: '' }),
    ).rejects.toThrow(BadRequestException);
    expect(tutor.processTurn).not.toHaveBeenCalled();
  });

  it('returns the reply from the tutor', async () => {
    tutor.processTurn.mockResolvedValue({ reply: 'What do you notice?' });
    const turn = { sessionId: 's', learnerId: 'l', message: 'Help' };

    await expect(controller.chat(turn)).resolves.toEqual({
      reply: 'What do you notice?',
    });
    expect(tutor.processTurn).toHaveBeenCalledWith(turn);
  });
});
