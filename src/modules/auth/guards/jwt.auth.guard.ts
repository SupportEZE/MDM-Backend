import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import * as fs from 'fs';
import * as path from 'path';
import * as jose from 'jose';
import { UserModel } from '../models/user.model';
import { CustomerModel } from '../models/customer.model';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  private publicKey: string;

  constructor(private reflector: Reflector,
    @InjectModel(UserModel.name) private userModel: Model<UserModel>,
    @InjectModel(CustomerModel.name) private customerModel: Model<CustomerModel>,
  ) {
    super();
    this.publicKey = fs.readFileSync(path.resolve(`${process.cwd()}/public.pem`), 'utf8');
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const request = context.switchToHttp().getRequest();

    if (isPublic || request.headers.key === process.env.INTERNAL_API_KEY) return true;

    const headers = request.headers;
    const token = headers['authorization']?.split(' ')[1];

    try {

      const canActivateWithPassport = await super.canActivate(context) as boolean;
      if (canActivateWithPassport) {
        return true;
      }
    } catch (error) {
      console.error('Passport authentication failed, falling back to custom JWT validation');
    }

    const data = await this.validateTokenWithJose(token);
    if (!data) {
      throw new UnauthorizedException('Token validation failed');
    }

    let user: any = await this.userModel.findOne({ _id: data.sub._id }).lean();
    if (!user) user = await this.customerModel.findOne({ _id: data.sub._id }).lean();
    if (!user) throw new UnauthorizedException('User not found');
    return request.user = user;
  }

  async validateTokenWithJose(token: string): Promise<any> {
    try {
      const publicKey = await jose.importSPKI(this.publicKey, 'RS256');
      const { payload } = await jose.jwtVerify(token, publicKey, {
        algorithms: ['RS256'],
        audience: global.AUDIENCE,
      });
      return payload;
    } catch (error) {
      throw new UnauthorizedException('Token validation failed with jose');
    }
  }
}
