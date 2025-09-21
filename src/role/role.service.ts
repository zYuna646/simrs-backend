import { Injectable, HttpStatus, HttpException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, ILike } from 'typeorm';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { FilterRoleDto } from './dto/filter-role.dto';
import { Role } from './entities/role.entity';
import {
  ApiResponse,
  Pagination,
} from '../common/interfaces/api-response.interface';

@Injectable()
export class RoleService {
  private readonly logger = new Logger(RoleService.name);

  constructor(
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
  ) {}

  async create(createRoleDto: CreateRoleDto): Promise<ApiResponse<Role>> {
    try {
      const role = this.roleRepository.create(createRoleDto);
      const savedRole = await this.roleRepository.save(role);

      return {
        code: HttpStatus.CREATED,
        status: true,
        message: 'Role created successfully',
        data: savedRole,
      };
    } catch (error) {
      this.logger.error(`Failed to create role: ${error.message}`, error.stack);
      throw new HttpException(
        {
          code: HttpStatus.INTERNAL_SERVER_ERROR,
          status: false,
          message: 'Failed to create role',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async findAll(filterDto: FilterRoleDto): Promise<ApiResponse<Role[]>> {
    try {
      const { search, page = 1, limit = 10 } = filterDto;

      const queryBuilder = this.roleRepository.createQueryBuilder('role');

      if (search) {
        queryBuilder.where(
          'role.name ILIKE :search OR role.slug ILIKE :search',
          {
            search: `%${search}%`,
          },
        );
      }

      queryBuilder.skip((page - 1) * limit);
      queryBuilder.take(limit);

      const [roles, total] = await queryBuilder.getManyAndCount();
      const totalPages = Math.ceil(total / limit);

      const pagination: Pagination = {
        total,
        page,
        limit,
        totalPages,
      };

      return {
        code: HttpStatus.OK,
        status: true,
        message: 'Roles retrieved successfully',
        data: roles,
        pagination,
      };
    } catch (error) {
      this.logger.error(`Failed to find roles: ${error.message}`, error.stack);
      throw new HttpException(
        {
          code: HttpStatus.INTERNAL_SERVER_ERROR,
          status: false,
          message: 'Failed to retrieve roles',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async findOne(id: string): Promise<ApiResponse<Role | null>> {
    try {
      const role = await this.roleRepository.findOne({ where: { id } });

      if (!role) {
        return {
          code: HttpStatus.NOT_FOUND,
          status: false,
          message: 'Role not found',
          data: null,
        };
      }

      return {
        code: HttpStatus.OK,
        status: true,
        message: 'Role retrieved successfully',
        data: role,
      };
    } catch (error) {
      this.logger.error(`Failed to find role: ${error.message}`, error.stack);
      throw new HttpException(
        {
          code: HttpStatus.INTERNAL_SERVER_ERROR,
          status: false,
          message: 'Failed to retrieve role',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async update(
    id: string,
    updateRoleDto: UpdateRoleDto,
  ): Promise<ApiResponse<Role | null>> {
    try {
      const role = await this.roleRepository.findOne({ where: { id } });

      if (!role) {
        return {
          code: HttpStatus.NOT_FOUND,
          status: false,
          message: 'Role not found',
          data: null,
        };
      }

      await this.roleRepository.update(id, updateRoleDto);
      const updatedRole = await this.roleRepository.findOne({ where: { id } });

      return {
        code: HttpStatus.OK,
        status: true,
        message: 'Role updated successfully',
        data: updatedRole,
      };
    } catch (error) {
      this.logger.error(`Failed to update role: ${error.message}`, error.stack);
      throw new HttpException(
        {
          code: HttpStatus.INTERNAL_SERVER_ERROR,
          status: false,
          message: 'Failed to update role',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async remove(id: string): Promise<ApiResponse<null>> {
    try {
      const role = await this.roleRepository.findOne({ where: { id } });

      if (!role) {
        return {
          code: HttpStatus.NOT_FOUND,
          status: false,
          message: 'Role not found',
          data: null,
        };
      }

      await this.roleRepository.delete(id);

      return {
        code: HttpStatus.OK,
        status: true,
        message: 'Role deleted successfully',
        data: null,
      };
    } catch (error) {
      this.logger.error(`Failed to delete role: ${error.message}`, error.stack);
      throw new HttpException(
        {
          code: HttpStatus.INTERNAL_SERVER_ERROR,
          status: false,
          message: 'Failed to delete role',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
