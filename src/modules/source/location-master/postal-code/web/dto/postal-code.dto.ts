import { IsString, IsOptional, IsObject, IsNumber, Min, IsArray, IsNotEmpty, Equals } from 'class-validator';
import { Transform } from 'class-transformer';

export class ReadPostalCodeDto {
    @IsOptional()
    @IsObject()
    filters: object;

    @IsOptional()
    @IsNumber()
    @Min(1)
    page: number;
    @IsOptional()
    @IsNumber()
    @Min(10)
    limit: number;
}

export class GetStatesDto {
    @IsOptional()
    @IsObject()
    filters?: object;

    @IsOptional()
    @IsString()
    @IsNotEmpty()
    state: string;

    @IsOptional()
    @IsObject()
    @IsNotEmpty()
    sorting: object;
}

export class GetDistrictsDto {
    @IsOptional()
    @IsObject()
    filters?: object;

    @IsNotEmpty()
    @IsString()
    state: string;

    @IsOptional()
    @IsString()
    @IsNotEmpty()
    district: string;

    @IsOptional()
    @IsObject()
    @IsNotEmpty()
    sorting: object;

}

export class ReadUsingPincodeDto {

    @IsNotEmpty()
    @IsString()
    pincode: string;

}

export class CreatePostalCodeDto {
    @IsNotEmpty()
    @IsString()
    state: string;

    @IsNotEmpty()
    @IsString()
    district: string;

    @IsNotEmpty()
    @IsString()
    city: string;

    @IsNotEmpty()
    @IsNumber()
    pincode: number;
}

export class UpdatePostalCodeDto {
    @IsNotEmpty()
    @IsString()
    _id: string;

    @IsNotEmpty()
    @IsString()
    state: string;

    @IsNotEmpty()
    @IsString()
    district: string;

    @IsNotEmpty()
    @IsString()
    city: string;

    @IsNotEmpty()
    @IsNumber()
    pincode: number;
}

export class DeletePostalCodeDto {

    @IsNotEmpty()
    @IsString()
    _id: string;

    @IsNotEmpty()
    @IsNumber()
    @Equals(1, { message: 'is_delete must be 1' }) // Ensures only value 1 is allowed
    is_delete: number;

}
