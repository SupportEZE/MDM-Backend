import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { JwtPayload } from 'src/modules/auth/interfaces/jwt-payload.interface';
import * as jwt from 'jsonwebtoken';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UserModel } from '../models/user.model';
// import { CustomerModel } from '../models/customer.model';
import { TokenType } from 'src/constants/token.type';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    @InjectModel(UserModel.name) private userModel: Model<UserModel>,
    // @InjectModel(CustomerModel.name) private customerModel: Model<CustomerModel>,

  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: configService.get<string>('auth.secret'),
      ignoreExpiration: true,
    });
  }


  async validate(payload: JwtPayload): Promise<UserModel> {
    try {
      if (!payload.id || payload.type !== TokenType.ACCESS_TOKEN) {
        throw new UnauthorizedException('Invalid token');
      }
      let user: any = await this.userModel.findOne({ _id: payload.id }).lean();
      // if (!user) user = await this.customerModel.findOne({ _id: payload.id }).lean();
      if (!user) throw new UnauthorizedException('User not found');
      return user;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new UnauthorizedException('Token has expired');
      } else if (error instanceof jwt.JsonWebTokenError) {
        throw new UnauthorizedException('Invalid token');
      }
      throw new UnauthorizedException('Authentication failed');
    }
  }
}
