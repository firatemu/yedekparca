import { IsOptional, IsString, IsEnum } from 'class-validator';
import { TeklifTipi } from '@prisma/client';

export class QueryTeklifDto {
  @IsOptional()
  @IsString()
  page?: string;

  @IsOptional()
  @IsString()
  limit?: string;

  @IsOptional()
  @IsEnum(TeklifTipi)
  teklifTipi?: TeklifTipi;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  cariId?: string;
}

