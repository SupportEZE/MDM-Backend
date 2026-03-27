
import { Injectable } from '@nestjs/common';;
import { RpcService } from './rpc.service';

@Injectable()
export class SmsService {
  private rpcUrl: string;
  constructor(
    private readonly rpcService: RpcService,
  ) {
    this.rpcUrl = `${process.env.SHARED_PROJECT_URL}/sms/`
  }

  async sendOtp(req: Request, params: any): Promise<any> {
    try {
      let options = {
        method: 'POST',
        url: `${this.rpcUrl}mobile`,
        json: true,
        simple: false,
        data: params
      };
      let response = await this.rpcService.call(options);
      return response?.data || null;
    } catch (error) {
      throw error.response.data
    }
  }
}