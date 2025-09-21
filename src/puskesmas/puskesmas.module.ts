import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PuskesmasService } from './puskesmas.service';
import { PuskesmasController } from './puskesmas.controller';
import { Puskesma } from './entities/puskesma.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Puskesma])],
  controllers: [PuskesmasController],
  providers: [PuskesmasService],
})
export class PuskesmasModule {}
