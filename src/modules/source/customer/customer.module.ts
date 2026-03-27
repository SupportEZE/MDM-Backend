import { Module } from '@nestjs/common';
import { CustomerController } from './web/customer.controller';
import { CustomerService } from './web/customer.service';
import { MongooseModule } from '@nestjs/mongoose';
import { CustomerModel, CustomerSchema } from './models/customer.model';
import { ResponseService } from 'src/services/response.service';
import { UserModel, UserSchema } from '../user/models/user.model';
import { CustomerTypeModel, CustomerTypeSchema } from '../customer-type/models/customer-type.model';
import { CryptoService } from 'src/services/crypto.service';
import { NotificationService } from 'src/shared/rpc/notification.service';
import { S3Service } from 'src/shared/rpc/s3.service';
import { CustomerTypeModule } from '../customer-type/customer-type.module';
import { LocationService } from 'src/services/location.service';
import { RedisService } from 'src/services/redis.service';
import { UserModule } from '../user/user.module';
import { CustomerDocsModel, CustomerDocsSchema } from './models/customer-docs.model';
import { InvitationModel, InvitationSchema } from '../invitation/models/invitation.model';
import { ModuleTransactionLogModel, ModuleTransactionLogSchema } from 'src/modules/logs/models/module-transaction-log';
import { CustomerDraftModel, CustomerDraftSchema } from './models/customer-draft.model';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: CustomerModel.name, schema: CustomerSchema },
      { name: CustomerDraftModel.name, schema: CustomerDraftSchema },
      { name: CustomerDocsModel.name, schema: CustomerDocsSchema },
      { name: UserModel.name, schema: UserSchema },
      { name: CustomerTypeModel.name, schema: CustomerTypeSchema },
      { name: InvitationModel.name, schema: InvitationSchema },
      { name: ModuleTransactionLogModel.name, schema: ModuleTransactionLogSchema },

    ]),
    CustomerTypeModule,
    UserModule,
  ],
  controllers: [CustomerController],
  providers: [
    CustomerService,
    ResponseService,
    CryptoService,
    NotificationService,
    S3Service,
    LocationService,
    RedisService
  ],
  exports: [CustomerService]
})
export class CustomerModule { }
