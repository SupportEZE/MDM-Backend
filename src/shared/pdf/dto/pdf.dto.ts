import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class GeneratePdtDto {
  @ApiProperty({
    description: 'HTML content for the product',
    example: '<div>Sample HTML</div>',
  })
  @IsNotEmpty()
  @IsString()
  html: string;

  @ApiProperty({
    description: 'Filename for the generated PDF',
    example: 'product-summary.pdf',
  })
  @IsNotEmpty()
  @IsString()
  filename: string;

  @ApiProperty({
    description: 'Name of the module',
    example: 'UserManagement',
  })
  @IsNotEmpty()
  @IsString()
  module_name: string;

  @ApiProperty({
    description: 'ID of the module',
    example: 'mod-123',
  })
  @IsNotEmpty()
  module_id: string | number;

  @ApiPropertyOptional({
    description: 'ID of the sub module (optional)',
    example: 'submod-456',
  })
  @IsOptional()
  sub_module_id?: string | number;

  @ApiPropertyOptional({
    description: 'Name of the sub module (optional)',
    example: 'UserPermissions',
  })
  @IsOptional()
  @IsString()
  sub_module_name?: string;
}
