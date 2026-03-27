import { Body, Controller, Patch, Post, Req, Request, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiBody } from '@nestjs/swagger';
import { CustomerService } from './customer.service';
import { _IdDto, CustomerIdDto } from 'src/common/dto/common.dto';
import { addAccountInfoDto, AddCommercialTermsDto, AddSalesPersonDto, addSalesSupportDto, CreateCustomerDto, DeleteCommercialTermsDto, DeleteSalesPersonUserDto, deleteSalesSupportUserDto, getCustomerDraftDto, GetGstDetailDto, salesHODStatusUpdateDto, salesUserReadDropdownDto, UpdateAccountInfoDto, UpdateCommercialTermsDto, UpdateCustomerDto, VerifyBankDto } from './dto/customer.dto';
import { Public } from 'src/decorators/public.decorator';
import { FilesInterceptor } from '@nestjs/platform-express';

@ApiTags('Customer')
@ApiBearerAuth()
@Controller('customer')
export class CustomerController {

  constructor(
    private readonly customerService: CustomerService,
  ) { }

  @Public()
  @Post('/create')
  async create(@Req() req: Request, @Body() params: CreateCustomerDto): Promise<any> {
    return await this.customerService.create(req, params);
  }

  @Public()
  @Post('/create-draft')
  async createDraft(@Req() req: Request, @Body() params: any): Promise<any> {
    return await this.customerService.createDraft(req, params);
  }

  @Public()
  @Post('/read-draft')
  async readDraft(@Req() req: Request, @Body() params: any): Promise<any> {
    return await this.customerService.readDraft(req, params);
  }

  @Patch('/update')
  async update(@Req() req: Request, @Body() params: UpdateCustomerDto): Promise<any> {
    return await this.customerService.update(req, params);
  }

  @Public()
  @Post('/upload')
  @UseInterceptors(FilesInterceptor('files', 10))
  async uploadFiles(
    @UploadedFiles() files: Express.Multer.File[],
    @Req() req: Request,
  ) {
    return this.customerService.upload(files, req);
  }

  @Post('/read')
  async read(@Req() req: Request, @Body() params: any): Promise<any> {
    return await this.customerService.read(req, params);
  }

  @Public()
  @Post('/detail')
  @ApiOperation({ summary: 'Customer Detail' })
  @ApiBody({ type: _IdDto })
  async detail(@Req() req: Request, @Body() params: _IdDto): Promise<_IdDto> {
    return this.customerService.detail(req, params);
  }

  @Public()
  @Post('/get-gst-detail')
  async getGstDetail(@Req() req: Request, @Body() params: GetGstDetailDto): Promise<any> {
    return await this.customerService.getGstDetail(req, params);
  }

  @Public()
  @Post('/verify-bank')
  async verifyBankDetail(@Req() req: Request, @Body() params: VerifyBankDto): Promise<any> {
    return await this.customerService.verifyBankDetail(req, params);
  }

  // sales support dropdown
  @Public()
  @Post('/sales-user-dropdown')
  getSalesSupportDropdown(@Req() req: Request, @Body() params: salesUserReadDropdownDto) {
    return this.customerService.getSalesSupportDropdown(req, params);
  }

  @Post('/sales-support/add')
  addSalesSupport(@Req() req: Request, @Body() params: addSalesSupportDto) {
    return this.customerService.addSalesSupport(req, params);
  }

  @Public()
  @Post('/sales-support-read')
  getSalesSupport(@Req() req: Request, @Body() params: CustomerIdDto) {
    return this.customerService.getSalesSupport(req, params);
  }

  @Patch('/sales-support-remove')
  deleteSalesSupport(@Req() req: Request, @Body() params: deleteSalesSupportUserDto) {
    return this.customerService.deleteSalesSupport(req, params);
  }


  // sales person api's
  // Add Sales Person
  @Post('/sales-person/add')
  addSalesPerson(@Req() req: Request, @Body() params: AddSalesPersonDto) {
    return this.customerService.addSalesPerson(req, params);
  }

  // Read Sales Person
  @Public()
  @Post('/sales-person-read')
  getSalesPerson(@Req() req: Request, @Body() params: CustomerIdDto) {
    return this.customerService.getSalesPerson(req, params);
  }

  // Soft Delete Sales Person
  @Patch('/sales-person-remove')
  deleteSalesPerson(@Req() req: Request, @Body() params: DeleteSalesPersonUserDto) {
    return this.customerService.deleteSalesPerson(req, params);
  }


  // commercial term app
  @Post('/commercial-terms/add')
  addCommercialTerms(@Req() req: Request, @Body() params: AddCommercialTermsDto) {
    return this.customerService.addCommercialTerms(req, params);
  }

  @Patch('/commercial-terms/update')
  updateCommercialTerm(@Req() req: Request, @Body() params: UpdateCommercialTermsDto) {
    return this.customerService.updateCommercialTerm(req, params);
  }

  @Public()
  @Post('/commercial-terms-read')
  getCommercialTerms(@Req() req: Request, @Body() params: CustomerIdDto) {
    return this.customerService.getCommercialTerms(req, params);
  }

  @Patch('/commercial-terms-remove')
  deleteCommercialTerms(@Req() req: Request, @Body() params: DeleteCommercialTermsDto) {
    return this.customerService.deleteCommercialTerms(req, params);
  }

  @Post('/send-to-hod')
  @ApiOperation({ summary: 'Send Customer Profile to Sales HOD' })
  @ApiBody({ type: _IdDto })
  async sendCustomerProfileToHOD(@Req() req: Request, @Body() params: CustomerIdDto): Promise<_IdDto> {
    return this.customerService.sendCustomerProfileToHOD(req, params);
  }

  @Public()
  @Post('/update-sales-hod')
  @ApiOperation({ summary: 'Sales HOD Approval' })
  async updateSalesHodStatus(@Req() req: Request, @Body() params: salesHODStatusUpdateDto): Promise<_IdDto> {
    return this.customerService.updateSalesHodStatus(req, params);
  }

  @Post('/account-approval')
  @ApiOperation({ summary: 'Account Approval' })
  async updateAccountPersonStatus(@Req() req: Request, @Body() params: any): Promise<any> {
    return this.customerService.updateAccountPersonStatus(req, params);
  }

  @Public()
  @Post('/get-doc')
  async getDocumentById(@Req() req: Request, @Body() params: _IdDto): Promise<_IdDto> {
    return await this.customerService.getDocumentByDocsId(req, params);
  }

  @Public()
  @Post('/save-draft')
  async saveCustomerDraft(@Req() req: Request, @Body() params: _IdDto): Promise<_IdDto> {
    return await this.customerService.saveCustomerDraft(req, params);
  }

  @Public()
  @Post('/verify-customer-info')
  async verifyCustomerInfo(@Req() req: Request, @Body() params: any ): Promise<any> {
    return await this.customerService.verifyCustomerInfo(req, params);
  }

  @Post('/sap-verify-customer-info')
  async sapVerifyCustomerInfo(@Req() req: Request, @Body() params: any ): Promise<any> {
    return await this.customerService.sapVerifyCustomerInfo(req, params);
  }


  @Post('/sap-commit')
  async sendCustomerDataToSAP(@Req() req: Request, @Body() params: any ): Promise<any> {
    return await this.customerService.sendCustomerDataToSAP(req, params);
  }
}
