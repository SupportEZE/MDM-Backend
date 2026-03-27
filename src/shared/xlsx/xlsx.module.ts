import { Module } from '@nestjs/common';
import { ResponseService } from 'src/services/response.service';
import { XlsxService } from './xlsx.service';
import { XlsxController } from './xlsx.controller';

@Module({
  providers: [XlsxService, ResponseService],
  controllers: [XlsxController],
  exports: [XlsxService]
})
export class XlsxModule { }
