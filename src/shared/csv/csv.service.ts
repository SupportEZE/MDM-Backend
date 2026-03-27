import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as fastcsv from 'fast-csv';
import { ApiRes } from 'src/common/dto/api-res.dto';
import { ResponseService } from 'src/services/response.service';
@Injectable()
export class CsvService {
  private tmpPath = `${process.cwd()}/public/tmp`;

  constructor(
    private readonly res: ResponseService

  ) { }

  async generateCsv(req: Request, params: any): Promise<any> {
    try {
      const { filename, data, header } = params;

      if (!Array.isArray(data) || data.length === 0) {
        return ApiRes.error(400, "No data available to generate CSV");
      }
      const filePath = `${this.tmpPath}/${filename}`;
      const downloadFileName = `tmp/${filename}`;

      if (!fs.existsSync(this.tmpPath)) {
        fs.mkdirSync(this.tmpPath, { recursive: true });
      }

      fs.writeFileSync(filePath, header.join(",") + "\n", "utf8");

      const formattedData = data.map(item => header.map(col => item[col] || ''));

      return new Promise((resolve, reject) => {
        const ws = fs.createWriteStream(filePath, { flags: 'a' });
        const csvStream = fastcsv
          .write(formattedData, { headers: false })
          .pipe(ws);

        ws.on("finish", () => {
          resolve(this.res.success('CSV.ANALYZED', { filename: downloadFileName }));
        });

        ws.on("error", (error) => {
          reject(ApiRes.error(500, "Failed to generate CSV", error));
        });
      });
    } catch (error) {
      return ApiRes.error(500, 'Bad Request', error);
    }
  }

  async readCsv(filePath: string): Promise<any[]> {
    try {
      const results: any[] = [];
      const stream = fs.createReadStream(filePath);
      // Return the promise so that the caller can handle it
      return new Promise((resolve, reject) => {
        stream.pipe(fastcsv.parse({ headers: true }))
          .on('data', (row) => {
            results.push(row);
          })
          .on('end', () => {
            resolve(results); // Resolve the promise with the results when parsing is done
          })
          .on('error', (error) => {
            reject(error); // Reject the promise if there is an error during parsing
          });
      });
    } catch (error) {
      // Catch any unexpected errors and reject the promise with the error message
      throw new Error(`Failed to read CSV: ${error.message}`);
    }
  }
}
