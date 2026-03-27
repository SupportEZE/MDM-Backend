import { Body, Controller, Post, Req, Request } from '@nestjs/common';
import { InvitationService } from './invitation.service';
import { Public } from 'src/decorators/public.decorator';
import { _IdDto } from 'src/common/dto/common.dto';
import { InvitationDto } from './dto/invitation.dto';

@Controller('invitation')
export class InvitationController {
  constructor(
    private readonly invitationService: InvitationService,
  ) { }

  @Post('/create')
  async create(@Req() req: Request, @Body() params: InvitationDto): Promise<any> {
    return await this.invitationService.create(req, params);
  }

  @Post('/read')
  async readInvites(@Req() req: Request, @Body() params: any): Promise<any> {
    return await this.invitationService.readInvites(req, params);
  }

  @Public()
  @Post('/validate')
  async validateInvitation(@Req() req: Request, @Body() params: _IdDto): Promise<any> {
    return await this.invitationService.validateInvitation(req, params);
  }

}
