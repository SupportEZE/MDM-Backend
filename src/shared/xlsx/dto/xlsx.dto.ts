import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsArray, IsNumber } from 'class-validator';

export class GenerateXlsxDto {
  @IsString()
  @IsNotEmpty()
  filename: string;

  @IsArray()
  @IsNotEmpty()
  data: string;
}

export class GenerateSampleXlsxDto {
  @IsNotEmpty()
  @IsNumber()
  form_id: number;
}

export class AnalyzeXlsxDto {

  @IsNotEmpty()
  @IsString()
  form_id: string;

}
