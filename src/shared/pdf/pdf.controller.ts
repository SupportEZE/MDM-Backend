import { Body, Controller, Post, Req, Res } from "@nestjs/common";
import { PdfService } from "./pdf.service";
import { GeneratePdtDto } from "./dto/pdf.dto";
import { FastifyRequest } from "fastify";

@Controller("pdf")
export class PdfController {
  constructor(private readonly pdfService: PdfService) {}

  @Post("/generate-html-pdf")
  async generateHtmlPdf(
    @Req() req: FastifyRequest,
    @Body() params: GeneratePdtDto,
    @Res() res: any
  ): Promise<any> {
    return await this.pdfService.generateHtmlPdf(req, params, res);
  }
}
