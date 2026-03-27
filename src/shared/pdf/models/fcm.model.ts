import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document,Types } from 'mongoose';
import { ParentSchema } from 'src/common/schema/parent.schema';
// import { COLLECTION_CONST } from 'src/config/collection.constant';
// @Schema()
// { collection: COLLECTION_CONST().CRM_FCM_TOKEN }
export class Base extends Document { }
const FcmSchema = SchemaFactory.createForClass(Base);
FcmSchema.add(ParentSchema.obj);

@Schema()
export class FcmModel extends Document {

    @Prop({ type: Number })
    org__id: number;

    @Prop({ type: String, required: true })
    fcm_token: string;

    @Prop({ type: Number})
    login_type_id: number; 

    @Prop({ type: Types.ObjectId, required: true })
    account_id: string; 

}


const childSchema = SchemaFactory.createForClass(FcmModel);
FcmSchema.add(childSchema.obj);
export { FcmSchema };
