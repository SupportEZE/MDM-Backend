import { Injectable } from "@nestjs/common";
import { RpcService } from "./rpc.service";
import { ConfigService } from "@nestjs/config";
import { AllConfigType } from "src/config/config.type";
import axios from "axios";
import * as fs from "fs";
import * as path from "path";
import * as puppeteer from "puppeteer";
import { buffer } from "stream/consumers";
@Injectable()
export class PdfService {
  constructor(private readonly configService: ConfigService<AllConfigType>) {}

  async htmlPdf(req: Request, params: any): Promise<any> {
    const pdfBuffer = await this.generateHtmlPdf(params);

    const buffer = Buffer.from(pdfBuffer);
    return {
      fileName: params.filename || "document.pdf",
      mimeType: "application/pdf",
      base64: buffer.toString("base64"),
    };
  }

  async generateHtmlPdf(params: any): Promise<Buffer | Uint8Array> {
    try {
      const browser = await puppeteer.launch({
        headless: true,
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
      });
      const page = await browser.newPage();

      await page.setContent(params.html, { waitUntil: "networkidle0" });

      await page.evaluate(() => {
        const imgs = Array.from(document.images);
        return Promise.all(
          imgs.map((img) => {
            if (!img.complete) {
              return new Promise((resolve, reject) => {
                img.addEventListener("load", resolve);
                img.addEventListener("error", reject);
              });
            }
            return Promise.resolve();
          })
        );
      });

      const pdfBuffer = await page.pdf({
        format: "A4",
        printBackground: true,
        margin: { top: "12mm", right: "5mm", bottom: "15mm", left: "5mm" },
        headerTemplate: `<div></div>`,
      });

      await browser.close();

      const filename =
        params.filename && params.filename.endsWith(".pdf")
          ? params.filename
          : `${params.filename || "document"}.pdf`;
      const filePath = path.join(
        __dirname,
        "../../uploads/EPPL/25-26/08",
        filename
      );
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(filePath, pdfBuffer);

      return pdfBuffer;
    } catch (error: any) {
      console.error("PDF generation error:", error);
      throw new Error(error.message || "PDF generation failed");
    } 
  }
}
