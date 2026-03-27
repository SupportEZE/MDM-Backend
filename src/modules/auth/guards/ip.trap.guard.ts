import { Injectable, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { ThrottlerGuard, ThrottlerException, ThrottlerStorage, ThrottlerModuleOptions } from '@nestjs/throttler';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { IpModel, IpStatus } from '../models/ip.model';
import { ControlService } from 'src/modules/control/control.service';


@Injectable()
export class IpTrapGuard extends ThrottlerGuard {
  constructor(
    @InjectModel(IpModel.name) private ipModel: Model<IpModel>,
    private controlService: ControlService,
    protected readonly options: ThrottlerModuleOptions,
    protected readonly storage: ThrottlerStorage,
    protected readonly reflector: Reflector,
  ) {
    super(options, storage, reflector);
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request:any = context.switchToHttp().getRequest<Request>();
    let ip =
      (request.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      request['ip'] ||
      request['socket']?.remoteAddress;

    if (ip?.startsWith('::ffff:')) {
      ip = ip.replace('::ffff:', '');
    }

    const control = await this.controlService.read(request);
    const match: Record<string, any> = { ip };

    // if (control?.ip_restriction_type === IpStatus.BLOCK) {
    //   match.status = IpStatus.BLOCK;
    //   const isBlocked = await this.ipModel.findOne(match);
    //   if (isBlocked) {
    //     throw new ForbiddenException('Access denied: IP is blocked');
    //   }
    // } else {
    //   match.status = IpStatus.UNBLOCK;
    //   const isAllowed = await this.ipModel.findOne(match);
    //   if (!isAllowed) {
    //     throw new ForbiddenException('Access denied: IP is blocked');
    //   }
    // }

    return super.canActivate(context);
  }

  protected async throwThrottlingException(context: ExecutionContext): Promise<void> {
    const request = context.switchToHttp().getRequest<Request>();
    let ip =
      (request.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      request['ip'] ||
      request['socket']?.remoteAddress;

    if (ip?.startsWith('::ffff:')) {
      ip = ip.replace('::ffff:', '');
    }

    if (ip) {
        const saveObj ={
            ...request['createObj'],
            ip
        }
        const document = new this.ipModel(saveObj);
        await document.save();
    }

    throw new ThrottlerException('Too Many Requests. Your IP is now trapped.');
  }
}
