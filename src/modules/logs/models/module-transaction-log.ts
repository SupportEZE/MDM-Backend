import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { Parent } from 'src/common/schema/parent.schema';
import { COLLECTION_CONST } from 'src/config/collection.constant';

@Schema({ collection: COLLECTION_CONST().CRM_MODULE_TRANSACTION_LOG })
export class ModuleTransactionLogModel extends Parent {

  @Prop({ type: String, required: false })
  module_type: string;

  @Prop({ type: Number, required: false })
  module_id: number;

  @Prop({ type: String, required: false })
  module_name: string;

  @Prop({ type: String, required: true })
  action: string;

  @Prop({ type: Object })
  changes?: Record<string, any>;

  @Prop({ type: String})
  message: string;

  @Prop({ type: Types.ObjectId})
  row_id: string;

}

const ModuleTransactionLogSchema = SchemaFactory.createForClass(ModuleTransactionLogModel);
export { ModuleTransactionLogSchema };
