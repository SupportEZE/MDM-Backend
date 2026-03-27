import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ResponseService } from 'src/services/response.service';
import { DropdownModel } from '../models/dropdown.model';
import { Model } from 'mongoose';
import { OptionModel } from '../models/dropdown-options.model';
import { PostalCodeModel } from './../../location-master/postal-code/models/postal-code.model';
import { Like, toObjectId } from 'src/common/utils/common.utils';

@Injectable()
export class DropdownService {
  constructor(
    @InjectModel(DropdownModel.name) private dropdownModel: Model<DropdownModel>,
    @InjectModel(OptionModel.name) private optionModel: Model<OptionModel>,
    @InjectModel(PostalCodeModel.name) private postalCodeModel: Model<PostalCodeModel>,
    private readonly res: ResponseService
  ) { }

  async create(req: Request, params: any): Promise<any> {
    try {
      const exist = await this.dropdownModel.findOne({ dropdown_name: params.dropdown_name, is_delete: 0, module_id: params.module_id }).exec();
      if (exist) {
        return this.res.error(HttpStatus.BAD_REQUEST, 'WARNING.ALREADY_EXIST');
      }

      const saveObj: Record<string, any> = {
        ...req['createObj'],
        ...params,
        dropdown_editable: true,
        status: 1
      };

      if (params.dependent_dropdown_name && params.dependent_dropdown_name.trim() !== '') {
        const dependent = await this.dropdownModel.findOne({ dropdown_name: params.dependent_dropdown_name, is_delete: 0 }).exec();

        if (!dependent) {
          return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.BAD_REQ', 'Dependent dropdown not found');
        }

        saveObj.dependent_dropdown_id = dependent._id;
      }

      const document = new this.dropdownModel(saveObj);
      await document.save();

      return this.res.success('SUCCESS.CREATE');
    } catch (error) {
      return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.BAD_REQ', error);
    }
  }

  async update(req: Request, params: any): Promise<any> {
    try {

      const exist: Record<string, any> = await this.dropdownModel.findOne({ dropdown_name: params.dropdown_name, is_delete: 0 }).exec();
      if (!exist) return this.res.success('WARNING.NOT_EXIST')
      const updateObj: Record<string, any> = {
        ...req['updateObj'],
        ...params,
      };
      await this.dropdownModel.updateOne({ dropdown_name: params.dropdown_name }, updateObj);
      return this.res.success('SUCCESS.UPDATE')
    } catch (error) {
      return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.BAD_REQ', error)
    }
  }

  async delete(req: Request, params: any): Promise<any> {
    try {
      const updateObj: Record<string, any> = {
        ...req['updateObj'],
        is_delete: 1,
      };

      await this.dropdownModel.updateOne({ dropdown_name: params.dropdown_name, module_id: params.module_id, module_type: params.module_type }, updateObj);

      await this.optionModel.updateOne({ dropdown_name: params.dropdown_name, module_id: params.module_id, module_type: params.module_type }, updateObj);

      return this.res.success('SUCCESS.DELETE')
    } catch (error) {
      return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.BAD_REQ', error.message)
    }
  }

  async read(req: Request, params: any): Promise<any> {
    try {
      let match: Record<string, any> =
      {
        is_delete: 0,
        module_id: params.module_id,
        dropdown_editable: true
      };
      let projection: Record<string, any> = {
        created_at: 1,
        created_name: 1,
        module_name: 1,
        dropdown_name: 1,
        dependent_dropdown_name: 1,
        dependent_dropdown_id: 1,
        dropdown_display_name: 1
      }
      const result: Record<string, any>[] = await this.dropdownModel.find(match, projection)
      return this.res.success('SUCCESS.FETCH', result)
    } catch (error) {
      return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.BAD_REQ', error.message)
    }
  }

  async createOption(req: Request, params: any): Promise<any> {
    try {
      const dropdownId = toObjectId(params.dropdown_id);

      const module_name = Object.keys(global.MODULES).find(
        key => global.MODULES[key] === params.module_id
      );

      const match: Record<string, any> = {
        module_id: params.module_id,
        option_name: params.option_name,
        dropdown_id: dropdownId,
        is_delete: 0,
      };

      if (params.dependent_option_name?.trim()) {
        match.dependent_option_name = params.dependent_option_name.trim();
      }

      const exist = await this.optionModel.findOne(match).exec();
      if (exist) {
        return this.res.error(HttpStatus.BAD_REQUEST, 'WARNING.EXIST');
      }
      const saveObj: Record<string, any> = {
        ...req['createObj'],
        ...params,
        dropdown_id: dropdownId,
        module_name,
        module_type: params.module_type || 'child',
        value: params?.value || params?.dropdown_name,
      };

      if (params.dependent_option_name?.trim()) {
        saveObj.dependent_option_name = params.dependent_option_name.trim();
        saveObj.dependent_option_value = params.dependent_option_name.trim();
      }
      const document = new this.optionModel(saveObj);
      await document.save();

      return this.res.success('SUCCESS.CREATE');
    } catch (error) {
      return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.BAD_REQ', error.message);
    }
  }

  async deleteOption(req: Request, params: any): Promise<any> {
    try {

      const exist: Record<string, any> = await this.optionModel.findOne({ _id: params._id }).exec();
      if (!exist) return this.res.error(HttpStatus.BAD_REQUEST, 'WARNING.NOT_EXIST')
      if (params.is_delete === exist.is_delete) return this.res.error(HttpStatus.BAD_REQUEST, 'WARNING.ALREADY_DELETE')
      const updateObj: Record<string, any> = {
        ...req['updateObj'],
        ...params
      };
      await this.optionModel.updateOne({ _id: params._id }, updateObj);
      return this.res.success('SUCCESS.DELETE')
    } catch (error) {
      return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.BAD_REQ', error.message)
    }
  }

  async readOption(req: Request, params: any): Promise<any> {
    try {
      let match: Record<string, any> = {is_delete: 0}

      if(params?.module_name) {
        match = {...match, module_name: params?.module_name}
      }

      if(params?.dropdown_id) {
        match = {...match, dropdown_id: toObjectId(params.dropdown_id)}
      }

      if(params?.dropdown_name) {
        match = {...match, dropdown_name: params?.dropdown_name}
      }

      const projection: Record<string, any> = {
        option_name: 1,
        value: 1,
        dependent_option_name: 1
      }
      if (params?.filters?.option_name) match.option_name = Like(params.filters.option_name);
      let result: Record<string, any>[] = await this.optionModel.find(match, projection).lean()
      result = result.map((row: any) => {
        return {
          ...row,
          label: row.option_name,
          value: row.value,
        }
      })
      return this.res.success('SUCCESS.FETCH', result)
    } catch (error) {
      return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.BAD_REQ', error.message)
    }
  }

  async readDropdown(req: Request, params: any): Promise<any> {
    try {
      let match: Record<string, any> = {
        is_delete: 0,
        module_id: params.module_id,
        dropdown_name: params.dropdown_name
      };

      if (params.dropdown_option && params.dropdown_option.trim() !== '') {
        match = { ...match, dependent_option_name: params.dropdown_option }
      }

      const projection: Record<string, any> = {
        option_name: 1,
        value: 1
      }
      if (params?.filters?.search) match.option_name = Like(params.filters.search);
      let result: Record<string, any>[] = await this.optionModel.find(match, projection).lean()

      result = result.map((row: any) => {
        return {
          label: row.option_name,
          value: row._id
        }
      })

      if (params?.internalCall) return result;
      return this.res.success('SUCCESS.FETCH', result)
    } catch (error) {
      return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.BAD_REQ', error.message)
    }
  }

  async readDropdownWithPagination(req: Request, params: any): Promise<any> {
    try {
      const match: Record<string, any> = {
        is_delete: 0,
        module_id: params.module_id,
        dropdown_name: params.dropdown_name,
      };

      const page: number = params?.page || global.PAGE;
      const limit: number = params?.limit || global.LIMIT;
      const skip: number = (page - 1) * limit;

      if (params?.filters?.category_name) {
        match.option_name = Like(params.filters.category_name);
      }

      const projection: Record<string, any> = {
        option_name: 1,
        value: 1,
        _id: 1
      };

      const [result, total] = await Promise.all([
        this.optionModel.find(match, projection).skip(skip).limit(limit).lean(),
        this.optionModel.countDocuments(match)
      ]);

      if (params?.internalCall) {
        return this.res.pagination(result, total, page, limit);
      }

      return this.res.pagination(result, total, page, limit);
    } catch (error) {
      return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.BAD_REQ', error.message);
    }
  }

}
