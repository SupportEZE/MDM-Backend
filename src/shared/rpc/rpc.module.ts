import { Global, Module } from '@nestjs/common';
import { RpcService } from './rpc.service';
import { HttpModule } from '@nestjs/axios';
import { ApilogModule } from '../apilog/apilog.module';
import { RedisService } from 'src/services/redis.service';
import { SmsService } from './sms.service';
@Global()
@Module({
  imports: [HttpModule,ApilogModule],
  providers: [RpcService, RedisService,SmsService],
  exports: [RpcService,SmsService],
})
export class RpcModule { }
