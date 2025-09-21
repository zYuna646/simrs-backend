import { PartialType } from '@nestjs/mapped-types';
import { CreatePuskesmaDto } from './create-puskesma.dto';

export class UpdatePuskesmaDto extends PartialType(CreatePuskesmaDto) {}
