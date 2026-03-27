import { Body, Controller, Get, Post, Req, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthWebLoginDto, LogoutDto, DeviceInfoDto, ValidateToken } from './dto/auth.dto';
import { Public } from './decorators/public.decorator';
import { Crypto } from '../../decorators/crypto.decorator';
import { ApiBearerAuth, ApiTags, ApiBody } from '@nestjs/swagger';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @ApiTags('Web-Auth')
  @Public()
  @ApiBody({ type: AuthWebLoginDto })
  @Post('web-login')
  async webLogin(@Req() req: Request, @Body() body: AuthWebLoginDto): Promise<any> {
    return await this.authService.webLogin(req, body);
  }

  @ApiTags('Web-Logout')
  @ApiTags('App-Logout')
  @ApiBearerAuth('Authorization')
  @ApiBody({ type: LogoutDto })
  @Post('logout')
  async logout(@Req() req: Request, @Body() body: LogoutDto): Promise<LogoutDto> {
    return await this.authService.logout(req, body);
  }

  @ApiTags('Web-Logout')
  @ApiTags('App-Logout')
  @ApiBearerAuth('Authorization')
  @ApiBody({ type: LogoutDto })
  @Public()
  @Get('get-jwks')
  async getJwks(): Promise<any> {
    return await this.authService.getJwks();
  }

  @ApiTags('App-Device-Info')
  @ApiBearerAuth('Authorization')
  @ApiBody({ type: DeviceInfoDto })
  @Post('device-info')
  async deviceInfo(@Req() req: Request, @Body() body: DeviceInfoDto): Promise<DeviceInfoDto> {
    return await this.authService.deviceInfo(req, body);
  }

  @ApiTags('Validate Token')
  @ApiBearerAuth('Authorization')
  @ApiBody({ type: ValidateToken })
  @Public()
  @Post('validate-token')
  async validateToken(@Req() req: Request): Promise<ValidateToken> {
    return await this.authService.validateToken(req);
  }
}


