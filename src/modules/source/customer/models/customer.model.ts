import { Prop, Schema, SchemaFactory, } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { Parent } from 'src/common/schema/parent.schema';
import { COLLECTION_CONST } from 'src/config/collection.constant';

export enum CustomerSource {
  INVITE = 'invite',
  WEB = 'web',
}

export enum Status {
  PENDING = 'Pending',
  APPROVED = 'Approved',
  REJECT = 'Reject',
}
// extra schema for customer
@Schema({ _id: false })
export class SalesSupport {

  @Prop({ type: Types.ObjectId, default: () => new Types.ObjectId() })
  _id: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'UserModel' })
  sales_support_id: Types.ObjectId;

  @Prop({ default: 0 })
  is_delete: number;
}

export const SalesSupportSchema =
  SchemaFactory.createForClass(SalesSupport);


@Schema({ _id: false })
export class SalesPerson {

  @Prop({ type: Types.ObjectId, default: () => new Types.ObjectId() })
  _id: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'UserModel' })
  sales_person_id: Types.ObjectId;

  @Prop({ type: Boolean, default: false, required: false })
  is_hod_approval_mail: boolean;

  @Prop({ default: 0 })
  is_delete: number;
}

export const SalesPersonSchema =
  SchemaFactory.createForClass(SalesPerson);


@Schema({ _id: false })
export class CommercialTerms {

  @Prop({ type: Types.ObjectId, default: () => new Types.ObjectId() })
  _id: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'OptionModel'})
  business_segment_id: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'OptionModel'})
  customer_group_id: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'OptionModel'})
  discount_type_id: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'OptionModel'})
  payment_terms_id: Types.ObjectId;

  @Prop()
  credit_limit: number;

  @Prop()
  dms_account: string;


}

export const CommercialTermsSchema =
  SchemaFactory.createForClass(CommercialTerms);

@Schema({ collection: COLLECTION_CONST().CRM_CUSTOMERS })
export class CustomerModel extends Parent {

  @Prop({ type: Types.ObjectId, required: true})
  invitation_id: Types.ObjectId;

  @Prop({ type: String, unique: true, required: true })
  gst_number: string;

  @Prop({ type: Types.ObjectId, required: true, ref: 'OptionModel' })
  gst_type_id: Types.ObjectId;

  @Prop({ type: String, required: true })
  company_name: string;

  @Prop({ type: String, required: true })
  company_type: string;

  @Prop({ type: String, required: true })
  legal_name: string;

  @Prop({ type: String })
  mobile: string;

  @Prop({ type: String, required: true })
  email: string;

  @Prop({ type: String })
  website_url: string;

  @Prop({ type: String, required: true })
  nature_of_business: string;

  @Prop({ type: String, required: true })
  access_type: string;

  @Prop({ type: String, required: true })
  pan_number: string;

  @Prop({ type: String, required: false })
  cin_number: string;

  @Prop({ type: Boolean, required: true })
  is_msme_udyam: boolean;

  @Prop({ type: String, required: false })
  msme_udyam_number: string;

  // bill to address
  @Prop({ type: String, required: true })
  bill_to_pincode: string;

  @Prop({ type: String, required: true })
  bill_to_state: string;

  @Prop({ type: String, required: true })
  bill_to_city: string;

  @Prop({ type: String, required: false })
  bill_to_block: string;

  @Prop({ type: String, required: true })
  bill_to_address: string;

  // ship to address
  @Prop({ type: String, required: true })
  ship_to_pincode: string;

  @Prop({ type: String, required: true })
  ship_to_state: string;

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

  @Prop({ type: String, required: true })
  account_name: string;

  @Prop({ type: String, required: false })
  bank_branch_name: string;

  @Prop({ type: String, required: true })
  bank_account_number: string;

  // Contact Person Details
  @Prop({ type: String, required: true })
  contact_person_name: string;

  @Prop({ type: String, required: true })
  contact_person_email: string;

  @Prop({ type: String, required: true })
  contact_person_designation: string;

  @Prop({ type: String, required: true })
  contact_person_mobile: string;

  @Prop({ type: Types.ObjectId, ref: 'UserModel' })
  sales_support_user_id: Types.ObjectId;

  @Prop({ type: [SalesSupportSchema], default: [] })
  sales_support_users: SalesSupport[];

  @Prop({ type: [SalesPersonSchema], default: [] })
  sales_person_users: SalesPerson[];

  @Prop({ type: [CommercialTermsSchema], default: [] })
  commercial_terms: CommercialTerms[];

  @Prop({ type: String })
  verification_id: string;

  @Prop({ type: String, enum: Status, required: false })
  sales_hod_status: string;

  @Prop({ type: String, required: false })
  sales_hod_remark: string;

  @Prop({ type: Boolean, required: false, default: false })
  is_hod_approved: boolean;

  @Prop({ type: String, required: false, default: '' })
  account_status: string;

  @Prop({ type: String, required: false })
  account_remark: string;

  @Prop({ type: String, required: false, default: false})
  is_sales_person_assigned: boolean;

  @Prop({ type: Boolean, required: false, default: false })
  is_account_detail_filled: boolean;

  @Prop({ type: Boolean, required: false, default: false })
  is_sales_support_assigned: boolean;

  @Prop({ type: Boolean, required: false, default: false })
  is_account_approval: boolean;

  @Prop({ type: Boolean, required: false, default: false })
  is_sap_verified: boolean;

  @Prop({ type: Object, required: false })
  verified_info?: Record<string, any>;

  @Prop({ type: Object, required: false })
  sap_verified_info?: Record<string, any>;

  @Prop({ type: String, required: false, default: Status.PENDING })
  sap_status: string;

  @Prop({ type: Object, required: false })
  sap_data?: Record<string, any>;
}

const CustomerSchema = SchemaFactory.createForClass(CustomerModel);

export { CustomerSchema };
