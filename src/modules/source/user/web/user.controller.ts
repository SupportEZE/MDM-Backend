import { Body, Controller, Post, Req, Get, Patch, Request } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto, ReadUserDto, UpdateUserDto, ReadUserDetailDto, readDropdown, UserStatusDto, DeleteUserDto } from './dto/user.dto';
import { _IdDto } from 'src/common/dto/common.dto';
@Controller('user')
export class UserController {
    constructor(
        private readonly userService: UserService

    ) { }

    @Post('/create')
    async create(@Req() req: any, @Body() params: CreateUserDto): Promise<any> {
        return await this.userService.create(req, params);
    }
    @Patch('/update')
    async update(@Req() req: any, @Body() params: UpdateUserDto): Promise<any> {
        return await this.userService.update(req, params);
    }
    @Post('/read')
    async read(@Req() req: any, @Body() params: ReadUserDto): Promise<ReadUserDto> {
        return await this.userService.read(req, params);
    }

    @Post('/detail')
    async detail(@Req() req: any, @Body() params: ReadUserDetailDto): Promise<ReadUserDetailDto> {
        return await this.userService.detail(req, params);
    }

    @Patch('/update-status')
    async updateStatus(@Req() req: Request, @Body() params: UserStatusDto): Promise<UserStatusDto> {
        return await this.userService.update(req, params);
    }

    @Patch('/delete')
    async delete(@Req() req: Request, @Body() params: DeleteUserDto): Promise<DeleteUserDto> {
        return await this.userService.update(req, params);
    }

    @Post('/read-dropdown')
    async readDropdown(@Req() req: Request, @Body() params: readDropdown) {
        return await this.userService.readDropdown(req, params);
    }
}
