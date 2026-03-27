import { Injectable } from "@nestjs/common";
import { HttpService } from "@nestjs/axios";
import { lastValueFrom } from "rxjs";
import { AxiosRequestConfig } from "axios";
import { ApilogService } from "src/shared/apilog/apilog.service";
import { RedisService } from "src/services/redis.service";

@Injectable()
export class RpcService {
  constructor(
    private readonly httpService: HttpService,
    private readonly apilogService: ApilogService,
    private readonly redisService: RedisService,
  ) {}

  async call(config: AxiosRequestConfig = {}) {
    const startTime = Date.now();
    try {
      const res = await lastValueFrom(this.httpService.request(config));
      this.externalApiLog(config, res?.data, startTime, res.status);
      return res.data;
    } catch (err: any) {
      this.externalApiLog(config, err.response?.data, startTime, err.status);
      const axiosCfg = err?.config || {};
      const axiosRes = err?.response;

      // For AggregateError (follow-redirects), show inner causes if any
      if (Array.isArray(err?.errors)) {
        console.error(
          "[RPC] Inner errors:",
          err.errors.map((e: any) => ({
            code: e?.code,
            message: e?.message,
          }))
        );
      }

      throw err;
    }
  }

  private async externalApiLog(options: any, response: any, startTime: any, status: any = 500) {
    try {

      const log_control = await this.redisService.get('log_control_config');
      if (log_control?.log_api_url_bypass?.some(u => options?.url?.includes(u))) {
        return;
      }

      const endTime = Date.now();
      const resTime = endTime - startTime;
      let logData = {
        api_status: status,
        api_method: options.method,
        api_url: options.url,
        api_header: JSON.stringify(options.headers),
        api_name: options.url,
        api_request: JSON.stringify(options.data || options.params),
        api_response: JSON.stringify(response),
        response_time: `${resTime} ms`,
      };
      this.apilogService.createExternalLog(logData);
    } catch (error) {
      throw error;
    }
  }
}
