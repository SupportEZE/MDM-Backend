import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { Parent } from 'src/common/schema/parent.schema';
import { COLLECTION_CONST } from 'src/config/collection.constant';

export enum Status {
  PENDING = 'Pending',
  APPROVED = 'Approved',
  REJECT = 'Reject',
}

@Schema({ collection: COLLECTION_CONST().CRM_CUSTOMER_DRAFT })
export class CustomerDraftModel extends Parent {

  @Prop({ type: Types.ObjectId, required: true})
  invitation_id: Types.ObjectId;

  @Prop({ type: Object })
  customer_draft?: Record<string, any>;

  @Prop({ type: String, enum: Status, required: false, default: Status.PENDING })
  status: string;
}

const CustomerDraftSchema = SchemaFactory.createForClass(CustomerDraftModel);

export { CustomerDraftSchema };
