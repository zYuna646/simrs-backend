import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';
import { FilterUserDto } from './dto/filter-user.dto';
import {
  ApiResponse,
  Pagination,
} from '../common/interfaces/api-response.interface';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<ApiResponse<User>> {
    try {
      // Hash password
      const salt = await bcrypt.genSalt();
      const hashedPassword = await bcrypt.hash(createUserDto.password, salt);

      const user = this.usersRepository.create({
        ...createUserDto,
        password: hashedPassword,
      });

      const savedUser = await this.usersRepository.save(user);

      // Remove password from response
      const { password, ...result } = savedUser;

      return {
        code: HttpStatus.CREATED,
        status: true,
        message: 'User created successfully',
        data: result as User,
      };
    } catch (error) {
      this.logger.error(`Failed to create user: ${error.message}`, error.stack);
      throw new HttpException(
        {
          code: HttpStatus.INTERNAL_SERVER_ERROR,
          status: false,
          message: 'Failed to create user',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async findAll(filterUserDto: FilterUserDto): Promise<ApiResponse<User[]>> {
    try {
      const {
        search,
        page = 1,
        limit = 10,
        role_id,
        puskesmas_id,
      } = filterUserDto;
      const skip = (page - 1) * limit;

      const queryBuilder = this.usersRepository.createQueryBuilder('user');
      queryBuilder
        .leftJoinAndSelect('user.role', 'role')
        .leftJoinAndSelect('user.puskesmas', 'puskesmas')
        .select([
          'user.id',
          'user.name',
          'user.email',
          'user.role_id',
          'user.puskesmas_id',
          'role.id',
          'role.name',
          'puskesmas.id',
          'puskesmas.name',
        ]);

      if (search) {
        queryBuilder.where(
          'user.name LIKE :search OR user.email LIKE :search',
          {
            search: `%${search}%`,
          },
        );
      }

      if (role_id) {
        queryBuilder.andWhere('user.role_id = :role_id', { role_id });
      }

      if (puskesmas_id) {
        queryBuilder.andWhere('user.puskesmas_id = :puskesmas_id', {
          puskesmas_id,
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
        message: 'Users retrieved successfully',
        data,
        pagination,
      };
    } catch (error) {
      this.logger.error(
        `Failed to retrieve users: ${error.message}`,
        error.stack,
      );
      throw new HttpException(
        {
          code: HttpStatus.INTERNAL_SERVER_ERROR,
          status: false,
          message: 'Failed to retrieve users',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async findOne(id: string): Promise<ApiResponse<User>> {
    try {
      const user = await this.usersRepository.findOne({
        where: { id },
        relations: ['role', 'puskesmas'],
        select: {
          id: true,
          name: true,
          email: true,
          role_id: true,
          puskesmas_id: true,
          role: {
            id: true,
            name: true
          },
          puskesmas: {
            id: true,
            name: true
          }
        },
      });

      if (!user) {
        throw new HttpException(
          {
            code: HttpStatus.NOT_FOUND,
            status: false,
            message: `User with ID ${id} not found`,
          },
          HttpStatus.NOT_FOUND,
        );
      }

      return {
        code: HttpStatus.OK,
        status: true,
        message: 'User retrieved successfully',
        data: user,
      };
    } catch (error) {
      this.logger.error(
        `Failed to retrieve user: ${error.message}`,
        error.stack,
      );
      throw new HttpException(
        {
          code: HttpStatus.INTERNAL_SERVER_ERROR,
          status: false,
          message: 'Failed to retrieve user',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async update(
    id: string,
    updateUserDto: UpdateUserDto,
  ): Promise<ApiResponse<User>> {
    try {
      const user = await this.usersRepository.findOneBy({ id });
      if (!user) {
        throw new HttpException(
          {
            code: HttpStatus.NOT_FOUND,
            status: false,
            message: `User with ID ${id} not found`,
          },
          HttpStatus.NOT_FOUND,
        );
      }

      // If password is being updated, hash it
      if (updateUserDto.password) {
        const salt = await bcrypt.genSalt();
        updateUserDto.password = await bcrypt.hash(
          updateUserDto.password,
          salt,
        );
      }

      await this.usersRepository.update(id, updateUserDto);
      const updatedUser = await this.usersRepository.findOne({
        where: { id },
        relations: ['role', 'puskesmas'],
        select: {
          id: true,
          name: true,
          email: true,
          role_id: true,
          puskesmas_id: true,
          role: {
            id: true,
            name: true
          },
          puskesmas: {
            id: true,
            name: true
          }
        },
      });

      if (!updatedUser) {
        throw new HttpException(
          {
            code: HttpStatus.NOT_FOUND,
            status: false,
            message: `Updated User with ID ${id} not found`,
          },
          HttpStatus.NOT_FOUND,
        );
      }

      return {
        code: HttpStatus.OK,
        status: true,
        message: 'User updated successfully',
        data: updatedUser,
      };
    } catch (error) {
      this.logger.error(`Failed to update user: ${error.message}`, error.stack);
      throw new HttpException(
        {
          code: HttpStatus.INTERNAL_SERVER_ERROR,
          status: false,
          message: 'Failed to update user',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async remove(id: string): Promise<ApiResponse<{ deleted: boolean }>> {
    try {
      const user = await this.usersRepository.findOneBy({ id });
      if (!user) {
        throw new HttpException(
          {
            code: HttpStatus.NOT_FOUND,
            status: false,
            message: `User with ID ${id} not found`,
          },
          HttpStatus.NOT_FOUND,
        );
      }

      await this.usersRepository.delete(id);

      return {
        code: HttpStatus.OK,
        status: true,
        message: 'User deleted successfully',
        data: { deleted: true },
      };
    } catch (error) {
      this.logger.error(`Failed to delete user: ${error.message}`, error.stack);
      throw new HttpException(
        {
          code: HttpStatus.INTERNAL_SERVER_ERROR,
          status: false,
          message: 'Failed to delete user',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
