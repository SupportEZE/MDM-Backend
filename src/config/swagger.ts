import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { CustomerModule } from 'src/modules/source/customer/customer.module';
import { LanguageModule } from 'src/modules/source/language/language.module';
import { UserModule } from 'src/modules/source/user/user.module';

export function setupSwagger(app: INestApplication, prefix: string): void {
  const config = new DocumentBuilder()
  .setTitle('EzeOne Technologies - OZONE MDM')
  .setDescription('API Documentation')
  .setVersion('1.0')
  .addBearerAuth(
    {
      type: 'http',
      scheme: 'Bearer',
      bearerFormat: 'JWT',
    },
    'Authorization'
  )
  .build();

  const document = SwaggerModule.createDocument(app, config, {
    include: [
      CustomerModule,
      LanguageModule,
      UserModule,
    ],
  });

  SwaggerModule.setup(`${prefix}/docs`, app, document);
}
