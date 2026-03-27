import { Module } from '@nestjs/common';
import { CryptoService } from 'src/services/crypto.service';
import { MongooseModule } from '@nestjs/mongoose';
import { ControlModel,ControlModelSchema } from './models/control.model';
import { ControlService } from './control.service';
import { ControlController } from './control.controller';
import { RedisService } from 'src/services/redis.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: ControlModel.name, schema: ControlModelSchema }]),
  ],
  controllers: [ControlController],
  providers: [ControlService,CryptoService,RedisService],
  exports:[ControlService,MongooseModule]
})
export class ControlModule { }
