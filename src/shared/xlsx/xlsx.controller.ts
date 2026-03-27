import { Body, Controller, Post, Req, Request } from '@nestjs/common';
import { XlsxService } from './xlsx.service';

@Controller('csv')
export class XlsxController {
  constructor(private readonly xlsxService: XlsxService) { }

}
