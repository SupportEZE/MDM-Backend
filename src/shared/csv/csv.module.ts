import { Module } from '@nestjs/common';
import { CsvService } from './csv.service';
import { ResponseService } from 'src/services/response.service';
import { CsvController } from './csv.controller';

@Module({
  providers: [CsvService, ResponseService],
  controllers: [CsvController],
  exports: [CsvService]
})
export class CsvModule { }
