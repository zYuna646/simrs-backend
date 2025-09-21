import {
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/create-auth.dto';
import * as bcrypt from 'bcrypt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private jwtService: JwtService,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async login(loginDto: LoginDto) {
    try {
      // Cari user berdasarkan email
      const user = await this.usersRepository.findOne({
        where: { email: loginDto.email },
        relations: ['role'],
      });

      // Verifikasi email
      if (!user) {
        throw new UnauthorizedException('Email atau password salah');
      }

      // Verifikasi password
      const isPasswordValid = await bcrypt.compare(
        loginDto.password,
        user.password,
      );
      if (!isPasswordValid) {
        throw new UnauthorizedException('Email atau password salah');
      }

      // Generate JWT token
      const payload = {
        sub: user.id,
        email: user.email,
        name: user.name,
        role_id: user.role_id,
        puskesmas_id: user.puskesmas_id,
      };

      return {
        code: HttpStatus.OK,
        status: true,
        message: 'Login berhasil',
        data: this.jwtService.sign(payload),
      };
    } catch (error) {
      this.logger.error(`Login error: ${error.message}`, error.stack);
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new HttpException(
        {
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Terjadi kesalahan saat login',
          success: false,
          data: null,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async verifyToken(token: string) {
    try {
      const payload = this.jwtService.verify(token);

      // Cari user berdasarkan id
      const user = await this.usersRepository.findOne({
        where: { id: payload.sub },
        relations: ['role', 'puskesmas'],
      });

      if (!user) {
        throw new UnauthorizedException('User tidak ditemukan');
      }

      return {
        code: HttpStatus.OK,
        status: true,
        message: 'Token valid',
        data: user,
      };
    } catch (error) {
      this.logger.error(
        `Token verification error: ${error.message}`,
        error.stack,
      );
      throw new HttpException(
        {
          statusCode: HttpStatus.UNAUTHORIZED,
          message: 'Token tidak valid atau kadaluarsa',
          success: false,
          data: null,
        },
        HttpStatus.UNAUTHORIZED,
      );
    }
  }
}
