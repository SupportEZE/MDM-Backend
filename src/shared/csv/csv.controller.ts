import { Body, Controller, Post, Req, Request } from '@nestjs/common';
import { CsvService } from './csv.service';
import {GenerateCsvDto } from './dto/csv.dto';

@Controller('csv')
export class CsvController {
  constructor(private readonly csvService: CsvService) { }

  @Post('generate')
  async generateCsv(@Req() req: Request, @Body() params: GenerateCsvDto): Promise<any> {
    return this.csvService.generateCsv(req, params);
  }

}
