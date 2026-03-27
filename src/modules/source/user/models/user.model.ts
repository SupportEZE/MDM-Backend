import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { preUpdateHook } from 'src/common/hooks/pre-update';
import { ParentSchema } from 'src/common/schema/parent.schema';
import { COLLECTION_CONST } from 'src/config/collection.constant';

@Schema({ collection: COLLECTION_CONST().CRM_USERS })
export class Base extends Document { }

const UserSchema = SchemaFactory.createForClass(Base);
UserSchema.add(ParentSchema.obj);

@Schema()
export class UserModel extends Document {
  @Prop({ type: Number, required: true })
  login_type_id: number;

  @Prop({ type: String, required: true })
  login_type_name: string;

  @Prop({ type: String, required: true })
  name: string;

  @Prop({ type: String, required: true })
  mobile: string;

  @Prop({ type: String,  match: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/ })
  email: string;

  @Prop({ type: String,required: true })
  username: string;

  @Prop({ type: String, required: true })
  password: string;

  @Prop({ type: String, required: true })
  user_code: string;

  @Prop({ type: String, required: true })
  designation: string;

  @Prop({ type: String })
  country: string;

  @Prop({ type: String })
  state: string;

  @Prop({ type: String })
  district: string;

  @Prop({ type: String })
  city: string;

  @Prop({ type: Number })
  pincode: number;

  @Prop({ type: String })
  address: string;

  @Prop({ type: String, default: 'Active' })
  status: string;

  @Prop({ type: String, default: null })
  jwt_app_token: string;

  @Prop({ type: String, default: null })
  jwt_web_token: string;

  @Prop({ type: String, default: null })
  fcm_token: string;

  @Prop({ type: String, default: 'en' })
  language_code: string;

  @Prop({ type: Object, default: {} })
  device_info?: Record<string, any>;

  @Prop({ type: String })
  department: string;

  @Prop({ type: Types.ObjectId, ref: 'OptionModel', required: true})
  location_id: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'OptionModel', required: true})
  zone_id: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'UserModel', required: false})
  reporting_manager_id: Types.ObjectId;

}

const childSchema = SchemaFactory.createForClass(UserModel);
UserSchema.add(childSchema.obj);
UserSchema.index({email:1},{
  unique:true,
  partialFilterExpression: {
    is_delete: 0,
    email: { $exists: true, $ne: null }
  }
}
);
UserSchema.index({user_code:1},{
  unique:true,
  partialFilterExpression:{is_delete:0}
});

UserSchema.pre('findOneAndUpdate', preUpdateHook);
UserSchema.pre('updateOne', preUpdateHook);
UserSchema.pre('updateMany', preUpdateHook);

export { UserSchema };
