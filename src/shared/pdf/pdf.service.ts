import { HttpStatus, Injectable } from "@nestjs/common";
import * as puppeteer from "puppeteer";
import { ApiRes } from "src/common/dto/api-res.dto";
import { S3Service } from "../rpc/s3.service";
import * as AWS from "aws-sdk";
import * as sharp from "sharp";
import { getSignedUrl } from "@aws-sdk/cloudfront-signer";
import fs from "fs";

@Injectable()
export class PdfService {
  private readonly s3: AWS.S3;
  private readonly BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME;

  constructor(private readonly s3Service: S3Service) {
    this.s3 = new AWS.S3({
      region: process.env.AWS_REGION,
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      signatureVersion: "v4",
    });
  }

  public async generateHtmlPdf(req: any, params: any, res: any): Promise<any> {
    try {
      const browser = await puppeteer.launch({
        headless: true,
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
      });
      const page = await browser.newPage();

      await page.setContent(params.html, {
        waitUntil: "networkidle0",
      });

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
        margin: {
          top: "12mm",
          right: "5mm",
          bottom: "15mm",
          left: "5mm",
        },
        headerTemplate: `<div></div>`,
      });
      await browser.close();

      const filename =
        params.filename && params.filename.endsWith(".pdf")
          ? params.filename
          : `${params.filename || "document"}.pdf`;

      res.header("Content-Type", "application/pdf");
      res.header("Content-Disposition", `attachment; filename="${filename}"`);
      res.send(pdfBuffer);

      const outputPath = `./uploads/${filename}`;
      fs.writeFileSync(outputPath, pdfBuffer);

      return;
    } catch (error: any) {
      console.error("PDF generation error:", error);
      return res.status(400).send({
        statusCode: 400,
        message: "ERROR.GENERATE_PDF",
        error: error.message || "PDF generation failed",
      });
    }
  }

  /** Generate signed URL for S3 object (CloudFront) */
  async signedfile(
    req: any,
    params: any
  ): Promise<{ signedUrl: string; dateLessThan: string }> {
    try {
      let expires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // default 24h
      if (params.type === "thumbnail") {
        expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(); // 7 days for thumbnails
      }

      const cloudfrontUrl = `${process.env.CLOUD_FRONT_URL}/${params.file_path}`;

      const signedUrl = getSignedUrl({
        url: cloudfrontUrl,
        keyPairId: process.env.KEY_PAIR_ID!,
        privateKey: process.env.PRIVATE_KEY!,
        dateLessThan: expires,
      });

      return { signedUrl, dateLessThan: expires };
    } catch (error) {
      console.error("CloudFront signed URL error:", error);
      throw error;
    }
  }
}
