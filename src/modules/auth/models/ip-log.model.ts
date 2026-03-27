import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { COLLECTION_CONST } from 'src/config/collection.constant';

@Schema({ collection: COLLECTION_CONST().CRM_IP_LOG })
export class Base extends Document { }
const IpLogSchema = SchemaFactory.createForClass(Base);

@Schema()
export class IpLogModel extends Document {

    @Prop({ default: Date.now })
    created_at: Date;

    @Prop({ type: String })
    ip: string;

    @Prop({ type: String })
    endpoint: string;

    @Prop({ type: String })
    method: string;

    @Prop({ type: Number })
    login_type_id: number;

    @Prop({ type: String })
    login_name: string;

    @Prop({ type: Types.ObjectId })
    login_id: string;

    @Prop({ type: String })
    access_token: string;

    @Prop({ type: String })
    refresh_token: string;

    @Prop({ type: Number })
    refresh_expiry: number;

    @Prop({ type: Number })
    access_expiry: number;

    @Prop({ type: String })
    status: string;

    @Prop({ type: Boolean })
    is_revoked: boolean;

    @Prop({ type: Object })
    geo?: Record<string, any>;

    @Prop({ type: Object })
    userAgent?: Record<string, any>;

}

const childSchema = SchemaFactory.createForClass(IpLogModel);
IpLogSchema.add(childSchema.obj);
export { IpLogSchema };
