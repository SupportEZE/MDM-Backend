import { Body, Get, Controller, Post, Req, Request, Patch } from '@nestjs/common';
import { PostalCodeService } from './postal-code.service';
import { ReadPostalCodeDto, GetStatesDto, GetDistrictsDto, ReadUsingPincodeDto, CreatePostalCodeDto, UpdatePostalCodeDto, DeletePostalCodeDto } from './dto/postal-code.dto';
import { Public } from 'src/decorators/public.decorator';

@Controller('postal-code')
export class PostalCodeController {
    constructor(private readonly postalCodeService: PostalCodeService) { }

    @Post('/read')
    async read(@Req() req: Request, @Body() params: ReadPostalCodeDto): Promise<ReadPostalCodeDto> {
        return await this.postalCodeService.read(req, params);
    }

    @Public()
    @Post('/states')
    async readStates(@Req() req: Request, @Body() params: GetStatesDto): Promise<GetStatesDto> {
        return await this.postalCodeService.readStates(req, params);
    }
    
    @Public()
    @Post('/districts')
    async readDistricts(@Req() req: Request, @Body() params: GetDistrictsDto
    ): Promise<GetDistrictsDto> {
        return await this.postalCodeService.readDistricts(req, params);
    }

    @Public()
    @Post('/read-using-pincode')
    async readUsingPincode(@Req() req: Request, @Body() params: ReadUsingPincodeDto
    ): Promise<ReadUsingPincodeDto> {
        return await this.postalCodeService.readUsingPincode(req, params);
    }
    @Post('/create')
    async create(@Req() req: Request, @Body() params: CreatePostalCodeDto): Promise<any> {
        return await this.postalCodeService.create(req, params);
    }
  
    @Patch('/update')
    async update(@Req() req: any, @Body() params: UpdatePostalCodeDto): Promise<any> {
        return await this.postalCodeService.update(req, params);
    }
    @Patch('/delete')
    async delete(@Req() req: Request, @Body() params:DeletePostalCodeDto): Promise<DeletePostalCodeDto> {
        return await this.postalCodeService.update(req, params);
    } 
}
