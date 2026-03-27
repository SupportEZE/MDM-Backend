import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ResponseService } from 'src/services/response.service';
import { InvitationService } from './invitation.service';
import { InvitationController } from './invitation.controller';
import { InvitationModel, InvitationSchema } from './models/invitation.model';
import { CustomerModel, CustomerSchema } from '../customer/models/customer.model';
import { UserModel, UserSchema } from '../user/models/user.model';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: InvitationModel.name, schema: InvitationSchema },
      { name: CustomerModel.name, schema: CustomerSchema },
      { name: UserModel.name, schema: UserSchema },
    ]),
  ],
  controllers: [InvitationController],
  providers: [InvitationService, ResponseService],
  exports: [InvitationService]
})
export class InvitationModule { }
