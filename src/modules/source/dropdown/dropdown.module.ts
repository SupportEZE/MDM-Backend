import { Module } from '@nestjs/common';
import { DropdownController } from './web/dropdown.controller';
import { DropdownService } from './web/dropdown.service';
import { MongooseModule } from '@nestjs/mongoose';
import { DropdownModel, DropdownSchema } from './models/dropdown.model';
import { OptionModel, OptionSchema } from './models/dropdown-options.model';
import { ResponseService } from 'src/services/response.service';
import { PostalCodeModel, PostalCodeSchema } from './../location-master/postal-code/models/postal-code.model';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: DropdownModel.name, schema: DropdownSchema },
      { name: OptionModel.name, schema: OptionSchema },
      { name: PostalCodeModel.name, schema: PostalCodeSchema },
    ]),

  ],
  controllers: [DropdownController],
  providers: [DropdownService, ResponseService],
  exports: [DropdownService]
})
export class DropdownModule { }
