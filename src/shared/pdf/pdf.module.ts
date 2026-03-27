import { Module,Global } from '@nestjs/common';
import { PdfService } from './pdf.service';
import { PdfController } from './pdf.controller';
import { S3Service } from '../rpc/s3.service';
@Global()
@Module({
  controllers: [PdfController],
  providers: [PdfService,S3Service],
})
export class PdfModule { }
