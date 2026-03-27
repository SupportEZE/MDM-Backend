import { Module } from '@nestjs/common';
import { LogService } from './log.service';
import { MongooseModule } from '@nestjs/mongoose';
import { LogController } from './log.controller';
import { ResponseService } from 'src/services/response.service';
import { ModuleTransactionLogModel, ModuleTransactionLogSchema } from './models/module-transaction-log';
import { FormBuilderLogModel, FormBuilderLogSchema } from './models/form-builder-log';

@Module({
  imports: [
    MongooseModule.forFeature(
      [
        { name: ModuleTransactionLogModel.name, schema: ModuleTransactionLogSchema },
        { name: FormBuilderLogModel.name, schema: FormBuilderLogSchema },
      ],
    )],
  controllers:[LogController,],
  providers: [LogService,ResponseService],
  exports:[LogService]
})
export class LogModule {}
