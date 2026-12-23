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

  it.each([
    ['a blank message', { sessionId: 's', learnerId: 'l', message: '  ' }],
    ['a missing session', { learnerId: 'l', message: 'Help' }],
    [
      'a message that is not text',
      { sessionId: 's', learnerId: 'l', message: {} },
    ],
    ['no body', undefined],
  ])('rejects %s without calling the tutor', async (_name, body) => {
    await expect(controller.chat(body)).rejects.toThrow(BadRequestException);
    expect(tutor.processTurn).not.toHaveBeenCalled();
  });

  it('passes a valid message on', async () => {
    tutor.processTurn.mockResolvedValue({ reply: 'What do you notice?' });
    const turn = { sessionId: 's', learnerId: 'l', message: 'Help' };

    await expect(controller.chat(turn)).resolves.toEqual({
      reply: 'What do you notice?',
    });
    expect(tutor.processTurn).toHaveBeenCalledWith(turn);
  });
});
