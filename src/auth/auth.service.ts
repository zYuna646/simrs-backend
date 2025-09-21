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

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(private jwtService: JwtService) {}

  async login(loginDto: LoginDto) {
    try {
      // Simulasi login - Dalam implementasi nyata, Anda akan memeriksa user dari database
      // Contoh: const user = await this.userRepository.findOne({ where: { email: loginDto.email } });

      // Untuk demo, kita gunakan user statis
      const user = {
        id: 1,
        email: 'admin@example.com',
        password: await bcrypt.hash('password123', 10),
        roles: ['admin'],
      };

      // Verifikasi email
      if (user.email !== loginDto.email) {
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
        roles: user.roles,
      };

      return {
        statusCode: HttpStatus.OK,
        message: 'Login berhasil',
        success: true,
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
      return {
        statusCode: HttpStatus.OK,
        message: 'Token valid',
        success: true,
        data: {
          id: payload.sub,
          email: payload.email,
          roles: payload.roles,
        },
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
