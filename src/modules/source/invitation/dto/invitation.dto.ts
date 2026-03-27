import {
  IsString,
  IsOptional,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class InvitationDto {

  @ApiPropertyOptional({ description: 'Customer Mobile Number', example: '9809876564' })
  @IsOptional()
  @IsString()
  mobile: string;

  @ApiPropertyOptional({ description: 'Customer email id', example: 'customer@mail.com' })
  @IsOptional()
  @IsString()
  email: string;

  @ApiPropertyOptional({ description: 'Company CC Mail ids comma separated.', example: 'company-mail1@mail.com, company-mail1@mail.com' })
  @IsOptional()
  email_cc: string[];

}
