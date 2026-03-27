import { Controller, Post ,Request,Req} from '@nestjs/common';
import { Crypto } from 'src/decorators/crypto.decorator';
import { ControlService } from './control.service';
import { Public } from '../auth/decorators/public.decorator';
@Controller('control')
export class ControlController {
    constructor(private readonly controlService: ControlService) { }
    @Crypto(false, false)
    @Post('/read')
    async read(@Req() req:Request): Promise<any> {
        return await this.controlService.read(req);
    }

    @Crypto(false, false)
    @Post('/keys')
    async keys(@Req() req:Request): Promise<any> {
        return await this.controlService.keys(req);
    }
}