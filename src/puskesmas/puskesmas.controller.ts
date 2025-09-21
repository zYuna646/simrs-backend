import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { PuskesmasService } from './puskesmas.service';
import { CreatePuskesmaDto } from './dto/create-puskesma.dto';
import { UpdatePuskesmaDto } from './dto/update-puskesma.dto';
import { FilterPuskesmaDto } from './dto/filter-puskesma.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiResponse } from '../common/interfaces/api-response.interface';
import { Puskesma } from './entities/puskesma.entity';

@Controller('puskesmas')
@UseGuards(JwtAuthGuard)
export class PuskesmasController {
  constructor(private readonly puskesmasService: PuskesmasService) {}

  @Post()
  async create(
    @Body() createPuskesmaDto: CreatePuskesmaDto,
  ): Promise<ApiResponse<Puskesma>> {
    return this.puskesmasService.create(createPuskesmaDto);
  }

  @Get()
  async findAll(
    @Query() filterPuskesmaDto: FilterPuskesmaDto,
  ): Promise<ApiResponse<Puskesma[]>> {
    return this.puskesmasService.findAll(filterPuskesmaDto);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<ApiResponse<Puskesma>> {
    return this.puskesmasService.findOne(+id);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updatePuskesmaDto: UpdatePuskesmaDto,
  ): Promise<ApiResponse<Puskesma>> {
    return this.puskesmasService.update(+id, updatePuskesmaDto);
  }

  @Delete(':id')
  async remove(
    @Param('id') id: string,
  ): Promise<ApiResponse<{ deleted: boolean }>> {
    return this.puskesmasService.remove(+id);
  }
}
