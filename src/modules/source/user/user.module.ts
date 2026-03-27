import { Module } from '@nestjs/common';
import { UserController } from './web/user.controller';
import { UserService } from './web/user.service';
import { MongooseModule } from '@nestjs/mongoose';
import { UserModel, UserSchema } from './models/user.model';
import { ResponseService } from 'src/services/response.service';
import { Lts } from 'src/shared/translate/translate.service';
import { CustomerModel, CustomerSchema } from '../customer/models/customer.model';
import { S3Service } from 'src/shared/rpc/s3.service';
@Module({
    imports: [
        MongooseModule.forFeature([
            { name: UserModel.name, schema: UserSchema },
            { name: CustomerModel.name, schema: CustomerSchema },
        ])
    ],
    controllers: [UserController],
    providers: [UserService, ResponseService, Lts, S3Service],
    exports: [UserService]
})
export class UserModule { }
