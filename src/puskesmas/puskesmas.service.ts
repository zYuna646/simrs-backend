import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreatePuskesmaDto } from './dto/create-puskesma.dto';
import { FilterPuskesmaDto } from './dto/filter-puskesma.dto';
import { UpdatePuskesmaDto } from './dto/update-puskesma.dto';
import { Puskesma } from './entities/puskesma.entity';
import {
  ApiResponse,
  Pagination,
} from '../common/interfaces/api-response.interface';

@Injectable()
export class PuskesmasService {
  private readonly logger = new Logger(PuskesmasService.name);

  constructor(
    @InjectRepository(Puskesma)
    private puskesmasRepository: Repository<Puskesma>,
  ) {}

  async create(
    createPuskesmaDto: CreatePuskesmaDto,
  ): Promise<ApiResponse<Puskesma>> {
    try {
      const puskesma = this.puskesmasRepository.create(createPuskesmaDto);
      const savedPuskesma = await this.puskesmasRepository.save(puskesma);

      return {
        code: HttpStatus.CREATED,
        status: true,
        message: 'Puskesmas created successfully',
        data: savedPuskesma,
      };
    } catch (error) {
      this.logger.error(
        `Failed to create puskesmas: ${error.message}`,
        error.stack,
      );
      throw new HttpException(
        {
          code: HttpStatus.INTERNAL_SERVER_ERROR,
          status: false,
          message: 'Failed to create puskesmas',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async findAll(
    filterPuskesmaDto: FilterPuskesmaDto,
  ): Promise<ApiResponse<Puskesma[]>> {
    try {
      const { search, page = 1, limit = 10 } = filterPuskesmaDto;
      const skip = (page - 1) * limit;

      const queryBuilder =
        this.puskesmasRepository.createQueryBuilder('puskesma');

      if (search) {
        queryBuilder.where('puskesma.name LIKE :search', {
          search: `%${search}%`,
        });
      }

      const [data, total] = await queryBuilder
        .skip(skip)
        .take(limit)
        .getManyAndCount();

      const pagination: Pagination = {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };

      return {
        code: HttpStatus.OK,
        status: true,
        message: 'Puskesmas retrieved successfully',
        data,
        pagination,
      };
    } catch (error) {
      this.logger.error(
        `Failed to retrieve puskesmas: ${error.message}`,
        error.stack,
      );
      throw new HttpException(
        {
          code: HttpStatus.INTERNAL_SERVER_ERROR,
          status: false,
          message: 'Failed to retrieve puskesmas',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async findOne(id: string): Promise<ApiResponse<Puskesma>> {
    try {
      const puskesma = await this.puskesmasRepository.findOneBy({ id });
      if (!puskesma) {
        throw new HttpException(
          {
            code: HttpStatus.NOT_FOUND,
            status: false,
            message: `Puskesmas with ID ${id} not found`,
          },
          HttpStatus.NOT_FOUND,
        );
      }
      return {
        code: HttpStatus.OK,
        status: true,
        message: 'Puskesmas retrieved successfully',
        data: puskesma,
      };
    } catch (error) {
      this.logger.error(
        `Failed to retrieve puskesmas: ${error.message}`,
        error.stack,
      );
      throw new HttpException(
        {
          code: HttpStatus.INTERNAL_SERVER_ERROR,
          status: false,
          message: 'Failed to retrieve puskesmas',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async update(
    id: string,
    updatePuskesmaDto: UpdatePuskesmaDto,
  ): Promise<ApiResponse<Puskesma>> {
    try {
      const puskesma = await this.puskesmasRepository.findOneBy({ id });
      if (!puskesma) {
        throw new HttpException(
          {
            code: HttpStatus.NOT_FOUND,
            status: false,
            message: `Puskesmas with ID ${id} not found`,
          },
          HttpStatus.NOT_FOUND,
        );
      }

      await this.puskesmasRepository.update(id, updatePuskesmaDto);
      const updatedPuskesma = await this.puskesmasRepository.findOneBy({ id });
      if (!updatedPuskesma) {
        throw new HttpException(
          {
            code: HttpStatus.NOT_FOUND,
            status: false,
            message: `Updated Puskesmas with ID ${id} not found`,
          },
          HttpStatus.NOT_FOUND,
        );
      }

      return {
        code: HttpStatus.OK,
        status: true,
        message: 'Puskesmas updated successfully',
        data: updatedPuskesma,
      };
    } catch (error) {
      this.logger.error(
        `Failed to update puskesmas: ${error.message}`,
        error.stack,
      );
      throw new HttpException(
        {
          code: HttpStatus.INTERNAL_SERVER_ERROR,
          status: false,
          message: 'Failed to update puskesmas',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async remove(id: string): Promise<ApiResponse<{ deleted: boolean }>> {
    try {
      const puskesma = await this.puskesmasRepository.findOneBy({ id });
      if (!puskesma) {
        throw new HttpException(
          {
            code: HttpStatus.NOT_FOUND,
            status: false,
            message: `Puskesmas with ID ${id} not found`,
          },
          HttpStatus.NOT_FOUND,
        );
      }

      await this.puskesmasRepository.delete(id);

      return {
        code: HttpStatus.OK,
        status: true,
        message: 'Puskesmas deleted successfully',
        data: { deleted: true },
      };
    } catch (error) {
      this.logger.error(
        `Failed to delete puskesmas: ${error.message}`,
        error.stack,
      );
      throw new HttpException(
        {
          code: HttpStatus.INTERNAL_SERVER_ERROR,
          status: false,
          message: 'Failed to delete puskesmas',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
