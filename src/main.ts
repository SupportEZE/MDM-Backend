import './constants/constants';
import './constants/redis-keys.contants';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import { AllConfigType } from './config/config.type';
import validationOptions from './utils/validation-options';
import * as express from 'express';
import { join } from 'path';
import * as fs from 'fs';
import * as https from 'https';
import * as bodyParser from 'body-parser';
import { Environment } from './config/app.config';
import { setupSwagger } from './config/swagger';
import * as basicAuth from 'express-basic-auth';
import { JwtAuthGuard } from './modules/auth/guards/jwt.auth.guard';
import { UserModel } from './modules/auth/models/user.model';
import { Model } from 'mongoose';
import { CustomerModel } from './modules/auth/models/customer.model';
import { getModelToken } from '@nestjs/mongoose';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    // logger: ['error', 'warn']
  });
  app.use(bodyParser.json({ limit: '5mb' }));
  app.use(bodyParser.urlencoded({ limit: '5mb', extended: true }));
  const configService = app.get(ConfigService<AllConfigType>);
  const prefix = configService.getOrThrow('app.apiPrefix', { infer: true });
  const reflector = app.get(Reflector);
  app.use(express.static(join(__dirname, '..', 'public')));
  app.setGlobalPrefix(configService.getOrThrow('app.apiPrefix', { infer: true }), {
    exclude: ['/'],
  });
  const jwtAuthGuardFactory = (reflector: Reflector, userModel: Model<UserModel>,customerModel: Model<CustomerModel>) => {
    return new JwtAuthGuard(reflector, userModel, customerModel);
  };
  
  const userModel = app.get(getModelToken(UserModel.name));
  const customerModel = app.get(getModelToken(CustomerModel.name));
  
  app.useGlobalGuards(jwtAuthGuardFactory(reflector, userModel, customerModel));
  app.useGlobalPipes(new ValidationPipe(validationOptions));
  app.use(
    [`/api/docs`],
    basicAuth({
      users: { EzeOne: 'EzeOne@CRM' },
      challenge: true,
    }),
  );

  const corsOrigins = process.env.CORS_ORIGIN_URL?.split(',').map((origin) =>
    origin.trim(),
  );

  setupSwagger(app, prefix);
  const PORT: number = configService.getOrThrow('app.port', { infer: true })
  const HOST: string = '0.0.0.0'
  let dev_URL: string;
  let prod_URL: string;
  let local_URL: string;
  let gravity_URL: string;
  let API_HTTPS_URL: any
  if (process.env.NODE_ENV === Environment.LOCAL) {
    local_URL = `http://localhost:${PORT}`;
    app.enableCors({
      origin: [local_URL],
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    });
    await app.listen(PORT, HOST);
    console.info(`Server is running locally at: ${PORT}`);
  } else {
    app.enableCors({
      origin: corsOrigins,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      credentials: true,
    });
    
    let sslOptions: Record<string, any>;
    // try {
    //   if (process.env.NODE_ENV === Environment.STAGE) {
    //     API_HTTPS_URL = `https://ezeone.tech:${PORT}`;
    //     sslOptions = {
    //       key: fs.readFileSync('/home/ssl_2025/ezeone.key'),
    //       cert: fs.readFileSync('/home/ssl_2025/STAR_ezeone_tech.crt'),
    //       ca: fs.readFileSync('/home/ssl_2025/STAR_ezeone_tech.ca-bundle'),
    //     };
    //   } else {
    //     API_HTTPS_URL = `https://etpl.ezeone.tech:${PORT}`;
    //     sslOptions = {
    //       key: fs.readFileSync('/home/ez_ssl/ezeone.key'),
    //       cert: fs.readFileSync('/home/ez_ssl/STAR_ezeone_tech.crt'),
    //       ca: fs.readFileSync('/home/ez_ssl/STAR_ezeone_tech.ca-bundle'),
    //     };
    //   }
    // } catch (error) {
    //   console.error('SSL certificate files not found or unreadable:', error);
    //   process.exit(1);
    // }
    
    await app.init();
    const server = https.createServer(sslOptions, app.getHttpAdapter().getInstance());
    server.listen(PORT, HOST, () => {
      console.info(`Server is running securely at: ${API_HTTPS_URL}`);
    });
  }
}

bootstrap();
