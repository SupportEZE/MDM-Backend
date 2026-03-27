import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsObject, IsNotEmpty, IsIn, IsOptional } from 'class-validator';

export enum PlatformEnum {
  APP = 'app',
  WEB = 'web',
}
export class VerifyWebAdminDto {
  @ApiProperty({
    description: 'Username is required for web platform',
    example: 'john_doe',
  })
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiProperty({
    description: 'Password is required for web platform',
    example: 'securePassword123!',
  })
  @IsString()
  @IsNotEmpty()
  password: string;

  @ApiPropertyOptional({
    description: 'IP Bypass Date',
    example: '2024-05-09',
  })
  @IsOptional()
  @IsString()
  ip_bypass_date?: string;
}

export class AuthWebLoginDto {
  @ApiProperty({
    description: 'Username required for backend login type',
    example: 'john_doe',
    required: false,
  })
  @IsString()
  @IsNotEmpty()
  username?: string;

  @ApiProperty({
    description: 'Password required for backend login type',
    example: 'securePassword123!',
    required: false,
  })
  @IsString()
  @IsNotEmpty()
  password?: string;
}

export class LogoutDto {
  @ApiProperty({
    enum: PlatformEnum,
    description: 'Platform: app or web',
    example: 'web',
  })
  @IsString()
  @IsNotEmpty()
  @IsIn([PlatformEnum.APP, PlatformEnum.WEB])
  platform: PlatformEnum;
}

export class DeviceInfoDto {
  @ApiProperty({
    description: 'Device information',
    type: Object,
    example: {
      deviceId: 'abc123',
      model: 'iPhone 14',
      os: 'iOS 17.1',
    },
  })
  @IsObject()
  @IsNotEmpty()
  device_info: Record<string, any>;
}

export class ValidateToken {
  @ApiProperty({
    description: 'JWT Bearer token',
    example:
      'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  @IsString()
  @IsNotEmpty()
  token: string;
}