import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { toObjectId } from 'src/common/utils/common.utils';
import { ResponseService } from 'src/services/response.service';
import { ModuleTransactionEnum } from './dto/log.dto';
import { ModuleTransactionLogModel } from './models/module-transaction-log';
import { FormBuilderLogModel } from './models/form-builder-log';

@Injectable()
export class LogService {
  constructor(
    @InjectModel(FormBuilderLogModel.name)
    private formBuilderLogModel: Model<FormBuilderLogModel>,
    @InjectModel(ModuleTransactionLogModel.name)
    private moduleTransactionLogModel: Model<ModuleTransactionLogModel>,
    private readonly res: ResponseService,
  ) { }

  async transactionAction(req: Request, params: any): Promise<any> {
    try {
      if (
        params.action === ModuleTransactionEnum.ADD ||
          params.action === ModuleTransactionEnum.UPDATE ||
          params.action === ModuleTransactionEnum.DELETE
      ) {
        if (!params?.row_id)
          return this.res.error(
            HttpStatus.BAD_REQUEST,
            'ERROR.BAD_REQ',
            'row_id is required',
          );
      }

      if (Array.isArray(params.row_id)) {
        params.row_id = params.row_id.map((id) => id);
      } else {
        params.row_id = params.row_id;
      }

      const saveObj: object = {
        ...req['createObj'],
        ...params,
      };

      await this.moduleTransactionLogModel.insertOne(saveObj);
      return this.res.success('SUCCESS.LOG_SAVE');
    } catch (error) {
      return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.BAD_REQ', error);
    }
  }

  async bulkTransactionAction(req: Request, logs: any[]): Promise<void> {
    if (!logs?.length) return;

    const createObj = req['createObj']; // created_by, timestamps, etc.

    const bulkDocs = logs.map(log => ({
      ...createObj,
      ...log,
    }));

    await this.moduleTransactionLogModel.insertMany(bulkDocs, {
      ordered: false,
    });
  }

  async read(req: Request, params: any): Promise<any> {
    try {
      let match: Record<string, any> = {
        is_delete: 0,
        module_id: params.module_id,
      };

      if (params?.row_id) {
        match.row_id = params.row_id;
      } else {
        match.$or = [
          { row_id: { $exists: false } },
          { action: 'delete' }, // Include rows with "delete" action when row_id is not provided
        ];
      }
      
      if (params?.start_date || params?.end_date) {
        match.created_at = {};
        if (params.start_date) match.created_at.$gte = new Date(params.start_date);
        if (params.end_date) match.created_at.$lte = new Date(params.end_date);
      }

      const projection: Record<string, any> = {
        created_at: 1,
        created_name: 1,
        message: 1,
        changes: 1,
        action: 1,
      };
      const sorting: Record<string, any> = {
        created_at: -1,
      };
      // Prepare query for both moduleData and formData
      const moduleData: Record<string, any>[] =
        await this.moduleTransactionLogModel
          .find(match, projection)
          .sort(sorting)
          .limit(500)
          .exec();

      let formData: Record<string, any>[];
      if (!params.row_id)
        formData = await this.formBuilderLogModel
          .find(match, projection)
          .sort(sorting)
          .limit(500)
          .exec();

      // Combine both moduleData and formData
      let data: Record<string, any>[] = [...moduleData, ...(formData || [])];

      // Sort by created_at in descending order, checking for valid dates
      data.sort((a: any, b: any) => {
        const dateA = a.created_at;
        const dateB = b.created_at;
        return dateB - dateA;
      });


      // Return success with the sorted data
      return this.res.success('SUCCESS.FETCH', data);
    } catch (error) {
      return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.BAD_REQ', error);
    }
  }
}
