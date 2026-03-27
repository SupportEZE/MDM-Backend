import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { Parent } from 'src/common/schema/parent.schema';
import { COLLECTION_CONST } from 'src/config/collection.constant';

@Schema({ collection: COLLECTION_CONST().CRM_INVITATION })
export class InvitationModel extends Parent {

  @Prop({ type: String, required: false })
  mobile: string;

  @Prop({ type: String, required: false })
  email: string;

  @Prop({ type: String, required: false })
  meta_msg_id: string;

  @Prop({ type: [String], required: false })
  email_cc: string[]

  @Prop({ type: Boolean, required: false, default: false})
  is_whatsapp_sent: boolean;

  @Prop({ type: Boolean, required: false, default: false})
  is_mail_sent: boolean;

  @Prop({ type: Types.ObjectId, required: false, default: null})
  customer_id: Types.ObjectId;

}

const InvitationSchema = SchemaFactory.createForClass(InvitationModel);

export { InvitationSchema };
