import { Prop, Schema, SchemaFactory, } from '@nestjs/mongoose';
import { Parent } from 'src/common/schema/parent.schema';
import { COLLECTION_CONST } from 'src/config/collection.constant';

// company_logo, company_picture, gsg_certificate_image, pan_card_image, msme_udyam_certificate_image, bank_cheque_image
export enum CustomerSource {
  INVITE = 'invite',
  WEB = 'web',
}

@Schema({ collection: COLLECTION_CONST().CRM_CUSTOMERS })
export class CustomerModel extends Parent {


  @Prop({ type: String, unique: true, required: true })
  gst_number: string;

  @Prop({ type: String, required: true })
  gst_type: string;

  @Prop({ type: String, required: true })
  company_name: string;

  @Prop({ type: String, required: true })
  company_type: string;

  @Prop({ type: String, required: true })
  legal_name: string;

  @Prop({ type: String })
  mobile: string;

  @Prop({ type: String })
  alt_mobile_no: string;

  @Prop({ type: String, required: true })
  email: string;

  @Prop({ type: String })
  webiste_url: string;

  @Prop({ type: String, required: true })
  nature_of_business: string;

  @Prop({ type: String, required: true })
  access_type: string;

  @Prop({ type: String, required: true })
  pan_number: string;

  @Prop({ type: Boolean, required: true })
  is_msme_udyam: boolean;

  @Prop({ type: String, required: true })
  msme_udyam_number: string;

  // bill to address
  @Prop({ type: String, required: true })
  bill_to_company_name: string;

  @Prop({ type: String, required: true })
  bill_to_pincode: string;

  @Prop({ type: String, required: true })
  bill_to_state: string;

  @Prop({ type: String, required: false })
  bill_to_district: string;

  @Prop({ type: String, required: true })
  bill_to_city: string;

  @Prop({ type: String, required: false })
  bill_to_block: string;

  @Prop({ type: String, required: true })
  bill_to_address: string;

  // ship to address
  @Prop({ type: String, required: true })
  ship_to_company_name: string;

  @Prop({ type: String, required: true })
  ship_to_pincode: string;

  @Prop({ type: String, required: true })
  ship_to_state: string;

  @Prop({ type: String, required: false })
  ship_to_district: string;

  @Prop({ type: String, required: true })
  ship_to_city: string;

  @Prop({ type: String, required: false })
  ship_to_block: string;

  @Prop({ type: String, required: true })
  ship_to_address: string;

  // Bank Details
  @Prop({ type: String, required: true })
  bank_ifsc_code: string;

  @Prop({ type: String, required: true })
  bank_name: string;

  @Prop({ type: String })
  bank_branch_name: string;

  @Prop({ type: String, required: true })
  bank_account_number: string;

  @Prop({ type: String })
  contact_person_name: string;

  @Prop({ type: String })
  contact_person_designation: string;
  
  @Prop({ type: String })
  contact_person_email: string;

  @Prop({ type: String })
  contact_person_mobile: string;

  @Prop({ type: String })
  contact_person_state: string;

  @Prop({ type: String })
  contact_person_district: string;

  @Prop({ type: String })
  contact_person_city: string;

  @Prop({ type: Number })
  contact_person_pincode: number;

  @Prop({ type: String })
  contact_person_address: string;

  @Prop({ type: String, enum: CustomerSource, required: true })
  source: string

  @Prop({ type: Object })
  form_data?: Record<string, any>;
}

const CustomerSchema = SchemaFactory.createForClass(CustomerModel);

export { CustomerSchema };
