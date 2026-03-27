import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ResponseService } from 'src/services/response.service';
import { CustomerTypeModel, CustomerTypeSchema } from './models/customer-type.model';
import { CustomerTypeController } from './web/customer-type.controller';
import { CustomerTypeService } from './web/customer-type.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: CustomerTypeModel.name, schema: CustomerTypeSchema },
    ]),
  ],
  controllers: [CustomerTypeController],
  providers: [CustomerTypeService, ResponseService],
  exports: [CustomerTypeService]
})
export class CustomerTypeModule { }
