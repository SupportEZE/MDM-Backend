import { ApiProperty } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty } from "class-validator";

export class _IdDto {
  @ApiProperty({
    description: 'Unique identifier',
    example: '609e126f61e3e53b7c2d672c',
  })
  @IsMongoId()
  @IsNotEmpty()
  _id: string;
}

export class CustomerIdDto {
  @ApiProperty({
    description: 'Unique identifier',
    example: '609e126f61e3e53b7c2d672c',
  })
  @IsMongoId()
  @IsNotEmpty()
  customer_id: string;
}

