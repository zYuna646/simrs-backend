import { IsOptional, IsString } from 'class-validator';
import { PaginationDto } from '../../common/interfaces/pagination.dto';

export class FilterPuskesmaDto extends PaginationDto {
  @IsOptional()
  @IsString()
  search?: string;
}
