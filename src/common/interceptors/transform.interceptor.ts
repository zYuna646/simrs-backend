import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  HttpStatus,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponse } from '../interfaces/api-response.interface';

@Injectable()
export class TransformInterceptor<T>
  implements NestInterceptor<T, ApiResponse<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse<T>> {
    return next.handle().pipe(
      map((data) => {
        const response: ApiResponse<T> = {
          code: data.code || HttpStatus.OK,
          status: data.status || true,
          message: data.message || 'Success',
          data: data.data || data,
        };

        if (data.pagination) {
          response.pagination = data.pagination;
        }

        return response;
      }),
    );
  }
}
