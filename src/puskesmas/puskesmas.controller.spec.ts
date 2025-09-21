import { Test, TestingModule } from '@nestjs/testing';
import { PuskesmasController } from './puskesmas.controller';
import { PuskesmasService } from './puskesmas.service';

describe('PuskesmasController', () => {
  let controller: PuskesmasController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PuskesmasController],
      providers: [PuskesmasService],
    }).compile();

    controller = module.get<PuskesmasController>(PuskesmasController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
