import { HttpStatus, Injectable } from '@nestjs/common';;
import { Model } from 'mongoose';
import { ControlModel } from './models/control.model';
import { InjectModel } from '@nestjs/mongoose';
import Redis from 'ioredis';
import { ApiRes } from 'src/common/dto/api-res.dto';
import { RedisService } from 'src/services/redis.service';

@Injectable()
export class ControlService {
  constructor(
    @InjectModel(ControlModel.name) private controlModel: Model<ControlModel>,
    private redisService:RedisService,
  ) { }

  async read(req: Request): Promise<any> {
    try {
      const data = await this.controlModel.findOne().lean();
      await this.redisService.set('log_control_config', data, 60*60*24, true);
      return data;
    } catch (error) {
      throw error
    }
  }

  async keys(req: Request): Promise<any> {
    try {
      const result:Record<string,any>={};
      let data:Record<string,any> = await this.controlModel.findOne({},{_crypto:1}).lean();
      result.crypto = data['_crypto'][process.env.NODE_ENV].api
      return ApiRes.success('SUCCESS.FETCH',result)
    } catch (error) {
      return ApiRes.error(HttpStatus.BAD_REQUEST,'ERROR.BAD_REQ',error)
    }
  }
}
