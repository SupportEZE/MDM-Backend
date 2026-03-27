import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsIn, ValidateIf, IsOptional, isNotEmpty, IsMobilePhone, IsNumber } from 'class-validator';

export class RefereshTokenDto {
    @IsString()
    @IsNotEmpty()
    refresh_token: string;
}
