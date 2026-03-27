import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ParentSchema } from 'src/common/schema/parent.schema';
import { COLLECTION_CONST } from 'src/config/collection.constant';

export enum IpStatus {
    BLOCK = 'block',
    UNBLOCK = 'unblock',
}

@Schema({ collection: COLLECTION_CONST().CRM_IP })
export class Base extends Document { }
const IpSchema = SchemaFactory.createForClass(Base);
IpSchema.add(ParentSchema.obj);

@Schema()
export class IpModel extends Document {

    @Prop({ type: String })
    ip: string;

    @Prop({ type: String, enum: IpStatus })
    status: string;
}

const childSchema = SchemaFactory.createForClass(IpModel);
IpSchema.add(childSchema.obj);
export { IpSchema };
