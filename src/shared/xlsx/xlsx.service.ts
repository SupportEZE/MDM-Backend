import { Injectable } from '@nestjs/common';
import * as XLSX from 'xlsx';
import * as fs from 'fs';
import { ApiRes } from 'src/common/dto/api-res.dto';
import { ResponseService } from 'src/services/response.service';

@Injectable()
export class XlsxService {
  private tmpPath = `${process.cwd()}/public/tmp`;

  constructor(
    private readonly res: ResponseService
  ) { }

  async generateXlsx(req: Request, params: any): Promise<any> {
    try {
      const { filename, data, header, sheetName } = params;

      if (!filename || !Array.isArray(header) || header.length === 0) {
        return ApiRes.error(400, "Invalid parameters for generating Excel");
      }

      const worksheetData = [
        header,
        ...(Array.isArray(data) && data.length > 0
          ? data.map(row => header.map(col => row[col] ?? ''))
          : [])
      ];

      const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
      const workbook = XLSX.utils.book_new();
      const sheet = sheetName || 'Sheet1';
      XLSX.utils.book_append_sheet(workbook, worksheet, sheet);

      const safeFilename = filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`;

      if (!fs.existsSync(this.tmpPath)) {
        fs.mkdirSync(this.tmpPath, { recursive: true });
      }

      let filePath = `${this.tmpPath}/${safeFilename}`
      XLSX.writeFile(workbook, filePath);


      const downloadFileName = `tmp/${safeFilename}`;
      return this.res.success('SUCCESS.EXPORT', { filename: downloadFileName });
    } catch (error) {
      return ApiRes.error(500, 'Failed to generate XLSX', error);
    }
  }
}
