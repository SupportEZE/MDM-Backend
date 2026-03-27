import { Body, Controller, Patch, Post, Req, Request } from '@nestjs/common';
import { DropdownService } from './dropdown.service';
import { CreateDropdownDto, ReadDropdownDto, UpdateDropdownDto, DeleteDropdownDto } from './dto/dropdown.dto';
import { CreateOptionDto, DeleteOptionDto, ReadOptionDropdownDto } from './dto/option.dto';
import { Public } from 'src/decorators/public.decorator';

@Controller('dropdown')
export class DropdownController {
  constructor(private readonly dropdownService: DropdownService) { }

  @Post('/create')
  async create(@Req() req: Request, @Body() params: CreateDropdownDto): Promise<any> {
    return await this.dropdownService.create(req, params);
  }

  @Post('/update')
  async update(@Req() req: Request, @Body() params: UpdateDropdownDto): Promise<any> {
    return await this.dropdownService.update(req, params);
  }

  @Post('/read')
  async read(@Req() req: Request, @Body() params: ReadDropdownDto): Promise<any> {
    return await this.dropdownService.read(req, params);
  }

  @Post('/delete')
  async delete(@Req() req: Request, @Body() params: DeleteDropdownDto): Promise<any> {
    return await this.dropdownService.delete(req, params);
  }

  @Post('/create-option')
  async createOption(@Req() req: Request, @Body() params: CreateOptionDto): Promise<any> {
    return await this.dropdownService.createOption(req, params);
  }

  @Patch('/delete-option')
  async deleteOption(@Req() req: Request, @Body() params: DeleteOptionDto): Promise<any> {
    return await this.dropdownService.deleteOption(req, params);
  }

  @Public()
  @Post('/read-option')
  async readOption(@Req() req: Request, @Body() params: any): Promise<any> {
    return await this.dropdownService.readOption(req, params);
  }

  @Post('/read-dropdown')
  async readDropdown(@Req() req: Request, @Body() params: ReadOptionDropdownDto): Promise<any> {
    return await this.dropdownService.readDropdown(req, params);
  }

}
