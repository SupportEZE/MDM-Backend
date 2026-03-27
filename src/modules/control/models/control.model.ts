import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ParentSchema } from 'src/common/schema/parent.schema';
import { COLLECTION_CONST } from 'src/config/collection.constant';

@Schema({ collection: COLLECTION_CONST().CRM_CONTROLS })
export class ControlModel extends Document {

  @Prop({ required: true })
  crypto: boolean;

  @Prop({ required: true })
  api_log: boolean;
}

const ControlModelSchema = SchemaFactory.createForClass(ControlModel);
ControlModelSchema.add(ParentSchema.obj);
export { ControlModelSchema };
