import { Test, TestingModule } from '@nestjs/testing';
import { PuskesmasService } from './puskesmas.service';

describe('PuskesmasService', () => {
  let service: PuskesmasService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PuskesmasService],
    }).compile();

    service = module.get<PuskesmasService>(PuskesmasService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
