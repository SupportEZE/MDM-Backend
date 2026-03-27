import { UserModule } from './modules/source/user/user.module';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import appConfig, { Environment } from './config/app.config';
import databaseConfig from './config/database.config';
import { MongoConfig } from './config/database/mongo.config';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { ApilogInterceptor } from './interceptors/apilog.interceptor';
import { ApilogModule } from './shared/apilog/apilog.module';
import { CryptoInterceptor } from './interceptors/crypto.interceptor';
import { CryptoService } from './services/crypto.service';
import { Reflector } from '@nestjs/core';
import { TranslateModule } from './shared/translate/translate.module';
import { CustomerModule } from './modules/source/customer/customer.module';
import { DropdownModule } from './modules/source/dropdown/dropdown.module';
import { CustomerTypeModule } from './modules/source/customer-type/customer-type.module';
import { RpcModule } from './shared/rpc/rpc.module';
import { RedisModule } from '@nestjs-modules/ioredis';
import { AuthModule } from './modules/auth/auth.module';
import authConfig from './config/auth.config';
import { LanguageModule } from './modules/source/language/language.module';
import { PostalCodeModule } from './modules/source/location-master/postal-code/postal-code.module';
import { PdfModule } from './shared/pdf/pdf.module';
import { InvitationModule } from './modules/source/invitation/invitation.module';
import { ControlModule } from './modules/control/control.module';
import { LogModule } from './modules/logs/log.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig, appConfig, authConfig],
      envFilePath: process.env.ENV_FILE ? [process.env.ENV_FILE] : ['.env'],
    }),
    RedisModule.forRoot({
      type: 'single',
      url: process.env.REDIS_URL,
    }),
    ...MongoConfig,
    ControlModule,
    ApilogModule,
    InvitationModule,
    UserModule,
    TranslateModule,
    CustomerModule,
    DropdownModule,
    CustomerTypeModule,
    PostalCodeModule,
    RpcModule,
    LanguageModule,
    AuthModule,
    PdfModule,
    LogModule,
  ],
  providers: [
    CryptoService,
    Reflector,
    {
      provide: APP_INTERCEPTOR,
      useClass: CryptoInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ApilogInterceptor,
    }
  ],

})
export class AppModule {
  constructor() {
    if (process.env.NODE_ENV !== Environment.PRODUCTION) {
      const mongoose = require('mongoose');
      mongoose.set('debug', true);
    }
  }
}
