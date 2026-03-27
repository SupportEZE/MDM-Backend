import { Controller, Post, Body, Req,Request } from '@nestjs/common';
import { LogService } from './log.service';
import {  ModuleTransactionLogDto, RealLogDto } from './dto/log.dto';
import { Public } from 'src/decorators/public.decorator';

@Controller('log')
export class LogController {
  constructor(private readonly logService: LogService) { }

  @Post('/transaction-action')
  async transactionAction(
    @Req() req: Request,
    @Body() params:ModuleTransactionLogDto
  ): Promise<any> {
    return this.logService.transactionAction(req,params)
  }

  @Post('/read')
  async read(@Req() req: Request,@Body() params:RealLogDto): Promise<RealLogDto> {
    return this.logService.read(req,params)
  }

}
