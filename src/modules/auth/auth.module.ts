import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AllConfigType } from 'src/config/config.type';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { ApiRes } from 'src/common/dto/api-res.dto';
import { CryptoService } from 'src/services/crypto.service';
import { MongooseModule } from '@nestjs/mongoose';
import { UserCryptoFields, UserModel, UserSchema } from './models/user.model';
// import { CustomerModel, CustomerSchema } from './models/customer.model';
import { ResponseService } from 'src/services/response.service';
import { Lts } from 'src/shared/translate/translate.service';
import { cryptoHook } from 'src/common/hooks/crypto-hook';
import { IpModel, IpSchema } from './models/ip.model';
import { RedisService } from 'src/services/redis.service';
import { IpLogModel, IpLogSchema } from './models/ip-log.model';
import { ControlModule } from '../control/control.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: IpModel.name, schema: IpSchema },
      // { name: CustomerModel.name, schema: CustomerSchema },
      { name: UserModel.name, schema: UserSchema },
      { name: IpLogModel.name, schema: IpLogSchema },

    ]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService<AllConfigType>) => ({
        secret: configService.get('auth.secret', { infer: true }),
        signOptions: {
          expiresIn: configService.get('auth.expires', { infer: true }),
        },
      }),
    }),
    ControlModule
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtStrategy,
    ApiRes,
    CryptoService,
    ResponseService,
    Lts,
    RedisService
  ],
  exports: [AuthService]
})
export class AuthModule { }
