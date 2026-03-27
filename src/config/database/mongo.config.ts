import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AllConfigType } from 'src/config/config.type';
import { DB_NAMES } from '../db.constant';

export const MongoConfig = [

  MongooseModule.forRootAsync({
    imports: [ConfigModule],
    inject: [ConfigService],
    useFactory: (configService: ConfigService<AllConfigType>) => ({
      uri: configService.getOrThrow<string>('database.crmDbUri', { infer: true }),
    }),
  }),

  MongooseModule.forRootAsync({
    connectionName: DB_NAMES().CORE_DB,
    imports: [ConfigModule],
    inject: [ConfigService],
    useFactory: (configService: ConfigService<AllConfigType>) => ({
      uri: configService.getOrThrow<string>('database.coreDbUri', { infer: true }),
    }),
  }),
];
