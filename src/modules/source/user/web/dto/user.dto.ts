import {
    IsString,
    IsNumber,
    IsOptional,
    IsEmail,
    IsIn,
    Matches,
    IsEnum,
    IsNotEmpty,
    IsObject,
    ValidateIf,
    Min,
    IsArray,
    Equals,
    IsMongoId,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Types } from 'mongoose';

export enum Status {
    Active = "Active",
    Inactive = "Inactive",
}

export class CreateUserDto {
    @ApiProperty({ description: 'Name of the user', example: 'John Doe' })
    @IsNotEmpty()
    @IsString()
    name: string;

    @ApiProperty({ description: 'Mobile number of the user', example: '+1234567890' })
    @IsNotEmpty()
    @IsString()
    @Matches(/^\+?[1-9]\d{1,14}$/)
    mobile: string;

    @ApiPropertyOptional({ description: 'Email address of the user', example: 'user@example.com' })
    @IsOptional()
    @IsEmail()
    @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    email: string;

    @ApiPropertyOptional({ description: 'Country of the user', example: 'USA' })
    @IsOptional()
    @IsString()
    country?: string;

    @ApiPropertyOptional({ description: 'State of the user', example: 'California' })
    @IsOptional()
    @IsString()
    state?: string;

    @ApiPropertyOptional({ description: 'District of the user', example: 'Los Angeles' })
    @IsOptional()
    @IsString()
    district?: string;

    @ApiPropertyOptional({ description: 'City of the user', example: 'Los Angeles' })
    @IsOptional()
    @IsString()
    city?: string;

    @ApiPropertyOptional({ description: 'Pincode of the user', example: 90001 })
    @IsOptional()
    @IsNumber()
    pincode?: number;

    @ApiPropertyOptional({ description: 'Address of the user', example: '123 Main St' })
    @IsOptional()
    @IsString()
    address?: string;

    @ApiPropertyOptional({ description: 'Login Type Id', example: 4 })
    @IsOptional()
    @IsNumber()
    login_type_id: string;

    @ApiProperty({ description: 'Name of designation', example: 'IT HEAD' })
    @IsOptional()
    @IsString()
    designation: string;

    @ApiProperty({ description: 'Name of department', example: 'IT' })
    @IsOptional()
    @IsString()
    department: string;

    @ApiProperty({ description: 'Location', example: '609d9e8f2f79981e9a1e233b' })
    @IsNotEmpty()
    @IsMongoId()
    location_id: Types.ObjectId;

    @ApiProperty({ description: 'Zone ID', example: '609d9e8f2f79981e9a1e233b' })
    @IsNotEmpty()
    @IsMongoId()
    zone_id: Types.ObjectId;

    @ApiPropertyOptional({ description: 'reporting manager ID', example: '609d9e8f2f79981e9a1e233b' })
    @IsOptional()
    @IsMongoId()
    reporting_manager_id: Types.ObjectId;

    @ApiProperty({ description: 'User Code', example: 'USR001' })
    @IsNotEmpty()
    @IsString()
    user_code: string;
}

export class UpdateUserDto {

    @ApiPropertyOptional({ description: 'User ID', example: '609d9e8f2f79981e9a1e233b' })
    @IsNotEmpty()
    @IsMongoId()
    _id: string;

    @ApiProperty({ description: 'Name of the user', example: 'John Doe' })
    @IsNotEmpty()
    @IsString()
    name: string;

    @ApiProperty({ description: 'Mobile number of the user', example: '+1234567890' })
    @IsNotEmpty()
    @IsString()
    @Matches(/^\+?[1-9]\d{1,14}$/)
    mobile: string;

    @ApiPropertyOptional({ description: 'Email address of the user', example: 'user@example.com' })
    @IsOptional()
    @IsEmail()
    @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    email?: string;

    @ApiProperty({ description: 'Unique user code', example: 'USR123' })
    @IsNotEmpty()
    @IsString()
    user_code: string;

    @ApiPropertyOptional({ description: 'Country of the user', example: 'USA' })
    @IsOptional()
    @IsString()
    country?: string;

    @ApiPropertyOptional({ description: 'State of the user', example: 'California' })
    @IsOptional()
    @IsString()
    state?: string;

    @ApiPropertyOptional({ description: 'District of the user', example: 'Los Angeles' })
    @IsOptional()
    @IsString()
    district?: string;

    @ApiPropertyOptional({ description: 'City of the user', example: 'Los Angeles' })
    @IsOptional()
    @IsString()
    city?: string;

    @ApiPropertyOptional({ description: 'Pincode of the user', example: 90001 })
    @IsOptional()
    @IsNumber()
    pincode?: number;

    @ApiPropertyOptional({ description: 'Address of the user', example: '123 Main St' })
    @IsOptional()
    @IsString()
    address?: string;

    @ApiProperty({ description: 'Name of designation', example: 'IT HEAD' })
    @IsOptional()
    @IsString()
    designation: string;

    @ApiProperty({ description: 'Name of department', example: 'IT' })
    @IsOptional()
    @IsString()
    department: string;

    @ApiProperty({ description: 'Zone ID', example: '609d9e8f2f79981e9a1e233b' })
    @IsOptional()
    @IsMongoId()
    zone_id: Types.ObjectId;

    @ApiProperty({ description: 'Location ID', example: '609d9e8f2f79981e9a1e233b' })
    @IsOptional()
    @IsMongoId()
    location_id: Types.ObjectId;

    @ApiPropertyOptional({ description: 'reporting manager ID', example: '609d9e8f2f79981e9a1e233b' })
    @IsOptional()
    @IsMongoId()
    reporting_manager_id: Types.ObjectId;

}

export class ReadUserDto {
    @ApiPropertyOptional({ description: 'Filters for querying users', example: { status: 'Active' } })
    @IsOptional()
    @IsObject()
    filters: object;

    @ApiPropertyOptional({ description: 'Sorting options for querying users', example: { name: 'asc' } })
    @IsOptional()
    @IsObject()
    sorting: object;

    @ApiPropertyOptional({ description: 'Sorting options for querying users', example: { name: 'asc' } })
    @IsNotEmpty()
    @IsNumber()
    login_type_id: number;

    @ApiProperty({ description: 'Page number for pagination', example: 1 })
    @IsNumber()
    @Min(1)
    page: number;

    @ApiPropertyOptional({ description: 'Number of records per page', example: 10 })
    @IsOptional()
    @IsNumber()
    @Min(10)
    limit: number;

}

export class ReadUserDetailDto {
    @ApiProperty({ description: 'User ID', example: '609d9e8f2f79981e9a1e233b' })
    @IsNotEmpty()
    @IsMongoId()
    @IsString()
    _id: string;
}

export class DeleteUserDto {
    @ApiProperty({ description: 'User ID to delete', example: '609d9e8f2f79981e9a1e233b' })
    @IsNotEmpty()
    @IsMongoId()
    @IsString()
    _id: string;

    @ApiProperty({
        description: 'Flag to confirm deletion',
        example: 1,
    })
    @IsNotEmpty()
    @IsNumber()
    @Equals(1, { message: 'is_delete must be 1' })
    is_delete: number;
}

export class UserStatusDto {
    @ApiProperty({ description: 'User ID', example: '609d9e8f2f79981e9a1e233b' })
    @IsNotEmpty()
    @IsMongoId()
    @IsString()
    _id: string;

    @ApiProperty({ description: 'state', example: { status: 'value' } })
    @IsNotEmpty()
    @IsString()
    @IsEnum(Status)
    status: Status;
}

export class readDropdown {
    @ApiProperty({ example: 'sunil sir', description: 'Search key to filter dropdown list' })
    @IsOptional()
    @IsString()
    search: string;
}


