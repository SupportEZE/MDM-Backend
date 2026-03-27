import { Module } from '@nestjs/common';
import { ApilogService } from './apilog.service';
import { MongooseModule } from '@nestjs/mongoose';
import { InternalApiLogModel,InternalApiLogSchema } from './models/internal-api-log.model';
import { ExternalApiLogsModel,ExternalApiLogsSchema } from './models/external-api-log.model';
import { RedisService } from 'src/services/redis.service';

@Module({
  imports:
  [
    MongooseModule.forFeature([
      { name: InternalApiLogModel.name, schema: InternalApiLogSchema },
      { name: ExternalApiLogsModel.name, schema: ExternalApiLogsSchema },
    ],
    )
  ],
  providers: [ApilogService, RedisService],
  exports:[ApilogService, RedisService]
})

export class ApilogModule {}
