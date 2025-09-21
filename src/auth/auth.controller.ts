import {
  Controller,
  Post,
  Body,
  UseGuards,
  Get,
  Headers,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/create-auth.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { ApiResponse } from '../common/interfaces/api-response.interface';
import { User } from 'src/users/entities/user.entity';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() loginDto: LoginDto): Promise<ApiResponse<string>> {
    return this.authService.login(loginDto);
  }

  @Get('verify')
  @UseGuards(JwtAuthGuard)
  async verify(
    @Headers('authorization') authHeader: string,
  ): Promise<ApiResponse<User>> {
    try {
      // Extract token from Bearer header
      const token = authHeader.split(' ')[1];
      if (!token) {
        throw new HttpException(
          {
            statusCode: HttpStatus.UNAUTHORIZED,
            message: 'Token tidak ditemukan',
            success: false,
            data: null,
          },
          HttpStatus.UNAUTHORIZED,
        );
      }

      return this.authService.verifyToken(token);
    } catch (error) {
      throw new HttpException(
        {
          statusCode: HttpStatus.UNAUTHORIZED,
          message: 'Token tidak valid',
          success: false,
          data: null,
        },
        HttpStatus.UNAUTHORIZED,
      );
    }
  }
}
