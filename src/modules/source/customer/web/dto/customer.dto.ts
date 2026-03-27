import {
  IsString, IsNotEmpty, IsOptional, IsNumber, IsEnum, IsMongoId, IsBoolean,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { Types } from 'mongoose';

export enum Status {
  Active = "Active",
  Inactive = "Inactive",
}

export enum HODStatus {
  Approve = "Approve",
  Pending = "Pending",
  Reject = "Reject",
}

export class CreateCustomerDto {

  @ApiProperty({
    description: 'Invitation Id',
    example: '609e126f61e3e53b7c2d672c',
  })
  @IsMongoId()
  @IsNotEmpty()
  invitation_id: string;

  @ApiPropertyOptional({ description: 'GST', example: 'USR123' })
  @IsNotEmpty()
  @IsString()
  gst_number: string;

  @ApiPropertyOptional({ description: 'GST TYPE ID', example: '609e126f61e3e53b7c2d672c' })
  @IsMongoId()
  @IsNotEmpty()
  gst_type_id: Types.ObjectId;

  @ApiPropertyOptional({ description: 'Company name', example: 'Ezeone' })
  @IsNotEmpty()
  @IsString()
  company_name: string;

  @ApiPropertyOptional({ description: 'Company type', example: 'Software' })
  @IsNotEmpty()
  @IsString()
  company_type: string;

  @ApiPropertyOptional({ description: 'Legal Name', example: 'Ezeone Pvt. Ltd.' })
  @IsNotEmpty()
  @IsString()
  legal_name: string;

  @ApiPropertyOptional({ description: 'Mobile Number', example: '89898765767' })
  @IsNotEmpty()
  @IsString()
  mobile: string;

  @ApiPropertyOptional({ description: 'Email Id', example: 'test@emial.com' })
  @IsOptional()
  @IsString()
  email: string;

  @ApiPropertyOptional({ description: 'Email Id', example: 'ezeonetech.com' })
  @IsString()
  website_url: string;

  @ApiPropertyOptional({ description: 'Nature of business', example: 'Technology' })
  @IsNotEmpty()
  @IsString()
  nature_of_business: string;


  @ApiPropertyOptional({ description: 'Access Type id', example: 'value' })
  @IsString()
  access_type: string;

  @ApiPropertyOptional({ description: 'Pan Card Number', example: 'ABCDE1234F' })
  @IsNotEmpty()
  @IsString()
  pan_number : string;

  @ApiPropertyOptional({ description: 'CIN Number', example: '1234567890' })
  @IsOptional()
  cin_number: string;

  @ApiPropertyOptional({ description: 'Is Msme', example: 'YES' })
  @IsNotEmpty()
  @IsBoolean()
  is_msme_udyam : boolean;

  @ApiPropertyOptional({ description: 'MSME Udyam Number', example: 'Technology' })
  @IsOptional()
  @IsString()
  msme_udyam_number : string;

  @ApiPropertyOptional({ description: 'Bill To Pincode', example: '121002' })
  @IsNotEmpty()
  @IsString()
  bill_to_pincode : string;

  @ApiPropertyOptional({ description: 'Bill To State', example: 'Haryana' })
  @IsNotEmpty()
  @IsString()
  bill_to_state : string;

  @ApiPropertyOptional({ description: 'Bill To city', example: 'Faridabad' })
  @IsOptional()
  @IsString()
  bill_to_city: string;

  @ApiPropertyOptional({ description: 'Bill To Block', example: 'Badkal' })
  @IsOptional()
  @IsString()
  bill_to_block: string;

  @ApiPropertyOptional({ description: 'Bill To Address', example: 'NIT Faridabad' })
  @IsNotEmpty()
  @IsString()
  bill_to_address: string;

  @ApiPropertyOptional({ description: 'Ship To Pincode', example: '121002' })
  @IsNotEmpty()
  @IsString()
  ship_to_pincode : string;

  @ApiPropertyOptional({ description: 'Ship To State', example: 'Haryana' })
  @IsNotEmpty()
  @IsString()
  ship_to_state : string;

  @ApiPropertyOptional({ description: 'Ship To city', example: 'Faridabad' })
  @IsNotEmpty()
  @IsString()
  ship_to_city: string;

  @ApiPropertyOptional({ description: 'Ship To Block', example: 'Badkal' })
  @IsOptional()
  @IsString()
  ship_to_block: string;

  @ApiPropertyOptional({ description: 'Ship To Address', example: 'NIT Faridabad' })
  @IsNotEmpty()
  @IsString()
  ship_to_address: string;

  @ApiPropertyOptional({ description: 'Bank IFSC Code', example: 'IDFC0001' })
  @IsNotEmpty()
  @IsString()
  bank_ifsc_code: string;

  @ApiPropertyOptional({ description: 'Bank Name', example: 'IDFC Bank' })
  @IsNotEmpty()
  @IsString()
  account_name: string;

  @ApiPropertyOptional({ description: 'Bank Name', example: 'IDFC Bank' })
  @IsNotEmpty()
  @IsString()
  bank_name: string;

  @ApiPropertyOptional({ description: 'Bank Branch Name', example: 'Sector 25' })
  @IsOptional()
  @IsString()
  bank_branch_name: string;

  @ApiPropertyOptional({ description: 'Bank Account Number', example: '123456789098' })
  @IsNotEmpty()
  @IsString()
  bank_account_number: string;

  @ApiPropertyOptional({ description: 'Contact Person Name', example: 'Rahul' })
  @IsNotEmpty()
  @IsString()
  contact_person_name: string;

  @ApiPropertyOptional()
  @IsNotEmpty()
  @IsString()
  contact_person_email: string;

  @ApiPropertyOptional({ description: 'Contact Person Designation', example: 'Accounts Head' })
  @IsNotEmpty()
  @IsString()
  contact_person_designation: string;

  @ApiPropertyOptional({ description: 'Contact Person Mobile', example: '8989898898' })
  @IsNotEmpty()
  @IsString()
  contact_person_mobile: string;

  @ApiPropertyOptional({ description: 'Contact Person Address', example: 'NIT Faridabad' })
  form_data?: Record<string, any>;

}

export class getCustomerDraftDto {
  @ApiProperty({
    description: 'Unique identifier',
    example: '609e126f61e3e53b7c2d672c',
  })
  @IsMongoId()
  @IsNotEmpty()
  invitation_id: string

}

export class addAccountInfoDto {

  @ApiProperty({
    description: 'Unique identifier',
    example: '609e126f61e3e53b7c2d672c',
  })
  @IsMongoId()
  @IsNotEmpty()
  customer_id: string

  @ApiProperty({
    description: "Identifier of Customer Group",
    example: "Retail",
  })
  @IsNotEmpty()
  @IsString()
  customer_group: string

  @ApiProperty({
    description: "Type of Discount",
    example: "Fix",
  })
  @IsNotEmpty()
  @IsString()
  discount_type: string

  @ApiProperty({
    description: "Account Receivable",
    example: 100000,
  })
  @IsNotEmpty()
  @IsString()
  account_receivable: string

  @ApiProperty({
    description: "Credit limit of customer",
    example: 100000,
  })
  @IsNotEmpty()
  @IsNumber()
  credit_limit: string

  @ApiProperty({
    description: "Credit limit of customer",
    example: 100000,
  })
  @IsNotEmpty()
  @IsString()
  payment_term: string

  @ApiProperty({
    description: "Payment Received initially.",
    example: 100000,
  })
  @IsNotEmpty()
  @IsNumber()
  down_payment_clearing_amount: string
}

export class UpdateAccountInfoDto extends PartialType(addAccountInfoDto) {}

export class UpdateCustomerDto {

  @ApiProperty({
    description: 'Unique identifier',
    example: '609e126f61e3e53b7c2d672c',
  })
  @IsMongoId()
  @IsNotEmpty()
  customer_id: string;

  @ApiPropertyOptional({ description: 'GST TYPE', example: 'Regular' })
  @IsOptional()
  @IsString()
  gst_type: string;

  @ApiPropertyOptional({ description: 'Company type', example: 'Software' })
  @IsOptional()
  @IsString()
  company_type: string;

  @ApiPropertyOptional({ description: 'Legal Name', example: 'Ezeone Pvt. Ltd.' })
  @IsOptional()
  @IsString()
  legal_name: string;

  @ApiPropertyOptional({ description: 'Alt Mobile Number', example: '89898765767' })
  @IsOptional()
  @IsString()
  alt_mobile: string;

  @ApiPropertyOptional({ description: 'Email Id', example: 'test@email.com' })
  @IsOptional()
  @IsString()
  email: string;

  @ApiPropertyOptional({ description: 'Website', example: 'ezeonetech.com' })
  @IsOptional()
  @IsString()
  website_url: string;

  @ApiPropertyOptional({ description: 'Nature of business' })
  @IsOptional()
  @IsString()
  nature_of_business: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  access_type: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  pan_number: string;

  @ApiPropertyOptional({ description: 'CIN Number', example: '1234567890' })
  @IsOptional()
  cin_number: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  is_msme_udyam: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  msme_udyam_number: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bill_to_company_name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bill_to_pincode: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bill_to_state: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bill_to_district: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bill_to_city: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bill_to_block: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bill_to_address: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ship_to_company_name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ship_to_pincode: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ship_to_state: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ship_to_district: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ship_to_city: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ship_to_block: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ship_to_address: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bank_ifsc_code: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bank_name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bank_branch_name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bank_account_number: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  contact_person_name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  contact_person_email: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  contact_person_designation: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  contact_person_mobile: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  contact_person_state: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  contact_person_district: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  contact_person_city: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  contact_person_pincode: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  contact_person_address: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  account_name: string;

  @ApiPropertyOptional({ description: 'Both Addresss', example: true, default: false })
  @IsOptional()
  @IsBoolean()
  is_both_address_same: boolean;

  @ApiPropertyOptional({ description: 'Steps', example: true, default: false })
  @IsOptional()
  @IsBoolean()
  is_sales_person_assigned: boolean;

  @ApiPropertyOptional({ description: 'Steps', example: true, default: false })
  @IsOptional()
  @IsBoolean()
  is_account_detail_filled: boolean;

  @ApiPropertyOptional({ description: 'Steps', example: true, default: false })
  @IsOptional()
  @IsBoolean()
  is_hod_approved: boolean;

  @ApiPropertyOptional({ description: 'Steps', example: true, default: false })
  @IsOptional()
  @IsBoolean()
  is_sap_verified: boolean;

  @ApiPropertyOptional({ description: 'Steps', example: true, default: false })
  @IsOptional()
  @IsBoolean()
  is_sap_commited: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  form_data?: Record<string, any>;
}

export class GetGstDetailDto {

  @ApiProperty({
    description: 'Invitation Id',
    example: '609e126f61e3e53b7c2d672c',
  })
  @IsMongoId()
  @IsNotEmpty()
  invitation_id: string;

  @ApiProperty({
    description: 'Gst Number',
    example: '29AAICP2912R1ZR',
  })
  @IsString()
  @IsNotEmpty()
  gst_number: string;

}

export class VerifyBankDto {

  @ApiProperty({
    description: 'Invitation Id',
    example: '609e126f61e3e53b7c2d672c',
  })
  @IsMongoId()
  @IsNotEmpty()
  invitation_id: string;

  @ApiProperty({
    description: 'Bank Account Number',
    example: '00011020001772',
  })
  @IsString()
  @IsNotEmpty()
  bank_account: string;

  @ApiProperty({
    description: 'IFSC Code',
    example: 'HDFC0000001',
  })
  @IsString()
  @IsNotEmpty()
  ifsc: string;

  @ApiProperty({
    description: 'Account Name of Bank account holder',
    example: 'EZEONE',
  })
  @IsOptional()
  @IsString()
  account_name: string;

  @ApiProperty({
    description: 'Phone Number',
    example: 'Mobile of Bank account holder',
  })
  @IsOptional()
  @IsString()
  phone: string;

}


export class salesHODStatusUpdateDto {

  @ApiProperty({
    description: 'Unique identifier',
    example: '609e126f61e3e53b7c2d672c',
  })
  @IsMongoId()
  @IsNotEmpty()
  customer_id: string;

  @ApiPropertyOptional({ description: 'Remark', example: 'LGTM' })
  @IsEnum(HODStatus)
  @IsString()
  sales_hod_status: string;

  @ApiPropertyOptional({ description: 'Remark', example: 'LGTM' })
  @IsOptional()
  @IsString()
  sales_hod_remark: string;

  @ApiPropertyOptional({ description: 'Verfication Id', example: '' })
  @IsOptional()
  @IsString()
  verification_id: string;

}

export class salesUserReadDropdownDto {

  @ApiProperty({
    description: 'login_type_id',
    example: 5,
  })
  @IsNotEmpty()
  @IsNotEmpty()
  login_type_id: string;
}

// Sales Support dto

export class SalesSupportItemDto {

 @ApiProperty({
    example: "665f8c2c6b82a32a9b1c1111"
  })
  @IsMongoId()
  sales_support_id: string;

  @ApiProperty({ example: "Rahul" })
  @IsOptional()
  @IsString()
  sales_support: string;

  @ApiProperty({ example: "Delhi" })
  @IsOptional()
  @IsString()
  base_location: string;

  @ApiProperty({ example: "North" })
  @IsOptional()
  @IsString()
  zone: string;

}

export class addSalesSupportDto {

  @ApiProperty({
    description: 'Unique identifier',
    example: '609e126f61e3e53b7c2d672c',
  })
  @IsMongoId()
  @IsNotEmpty()
  customer_id: string;

  @ApiProperty({
    type: [SalesSupportItemDto],
    description: 'Sales support users array'
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SalesSupportItemDto)
  data: SalesSupportItemDto[];

}

export class deleteSalesSupportUserDto {

  @ApiProperty({
    description: 'Unique identifier',
    example: '609e126f61e3e53b7c2d672c',
  })
  @IsMongoId()
  @IsNotEmpty()
  customer_id: string;

  @ApiProperty({
    description: 'Unique identifier',
    example: '609e126f61e3e53b7c2d672c',
  })
  @IsMongoId()
  @IsNotEmpty()
  _id: string;

}


// Sales Person dto

export class SalesPersonItemDto {

  @ApiProperty({
    example: "665f8c2c6b82a32a9b1c2222"
  })
  @IsMongoId()
  sales_person_id: string;

  @ApiProperty({ example: "John Doe" })
  @IsOptional()
  @IsString()
  sales_person: string;

  @ApiProperty({ example: "Delhi" })
  @IsOptional()
  @IsString()
  base_location: string;

  @ApiProperty({ example: "North" })
  @IsOptional()
  @IsString()
  zone: string;

  @ApiProperty({ example: true})
  @IsNotEmpty()
  @IsBoolean()
  is_hod_approval_mail: boolean;

}

// Add Sales Person DTO
export class AddSalesPersonDto {

  @ApiProperty({
    description: 'Customer unique identifier',
    example: '609e126f61e3e53b7c2d672c',
  })
  @IsMongoId()
  @IsNotEmpty()
  customer_id: string;

  @ApiProperty({
    type: [SalesPersonItemDto],
    description: 'Sales person users array'
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SalesPersonItemDto)
  data: SalesPersonItemDto[];

}

// Delete Sales Person user DTO
export class DeleteSalesPersonUserDto {

  @ApiProperty({
    description: 'Customer unique identifier',
    example: '609e126f61e3e53b7c2d672c',
  })
  @IsMongoId()
  @IsNotEmpty()
  customer_id: string;

  @ApiProperty({
    description: 'Sales person array item _id to soft delete',
    example: '609e126f61e3e53b7c2d672e',
  })
  @IsMongoId()
  @IsNotEmpty()
  _id: string;
}


// commercial term
export class CommercialTermsItemDto {

  @ApiProperty({ example: "609e126f61e3e53b7c2d672e" })
  @IsMongoId()
  @IsNotEmpty()
  business_segment_id: Types.ObjectId;

  @ApiProperty({ example: "609e126f61e3e53b7c2d672e" })
  @IsMongoId()
  @IsNotEmpty()
  customer_group_id: Types.ObjectId;

  @ApiProperty({ example: "609e126f61e3e53b7c2d672e" })
  @IsMongoId()
  @IsNotEmpty()
  discount_type_id: Types.ObjectId;

  @ApiProperty({ example: "609e126f61e3e53b7c2d672e" })
  @IsMongoId()
  @IsNotEmpty()
  payment_terms_id: Types.ObjectId;

  @ApiProperty({ example: 50000 })
  @IsOptional()
  @IsNumber()
  credit_limit: number;

  @ApiProperty({ example: "Yes" })
  @IsString()
  @IsNotEmpty()
  dms_account: string;

}

export class AddCommercialTermsDto {

  @ApiProperty({
    description: 'Customer ID',
    example: '609e126f61e3e53b7c2d672c',
  })
  @IsMongoId()
  @IsNotEmpty()
  customer_id: string;

  @ApiProperty({
    type: CommercialTermsItemDto,
    description: 'Commercial terms'
  })
  @IsNotEmpty()
  data: CommercialTermsItemDto;

}

export class UpdateCommercialTermsDto {

  @ApiProperty({
    description: 'Customer ID',
    example: '609e126f61e3e53b7c2d672c',
  })
  @IsMongoId()
  @IsNotEmpty()
  customer_id: string;

  @ApiProperty({
    description: 'Commercial Term ID',
    example: '609e126f61e3e53b7c2d672d',
  })
  @IsMongoId()
  @IsNotEmpty()
  commercial_id: string;

  @ApiProperty({
    type: CommercialTermsItemDto,
    description: 'Commercial term object'
  })
  @ValidateNested()
  @Type(() => CommercialTermsItemDto)
  data: CommercialTermsItemDto;

}


export class DeleteCommercialTermsDto {

  @ApiProperty({
    description: 'Customer ID',
    example: '609e126f61e3e53b7c2d672c',
  })
  @IsMongoId()
  @IsNotEmpty()
  customer_id: string;

  @ApiProperty({
    description: 'Commercial term array _id',
    example: '665f8c2c6b82a32a9b1c4444',
  })
  @IsMongoId()
  @IsNotEmpty()
  _id: string;

}

