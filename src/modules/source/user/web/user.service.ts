import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { UserModel } from '../models/user.model';
import { Model } from 'mongoose';
import { ResponseService } from 'src/services/response.service';
import { CustomerModel } from '../../customer/models/customer.model';
import { toObjectId, generatePassword, generateUsername, commonSearchFilter, commonFilters, Like, nextSeq } from 'src/common/utils/common.utils';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(UserModel.name) private userModel: Model<UserModel>,
    @InjectModel(CustomerModel.name) private customerModel: Model<CustomerModel>,
    private readonly res: ResponseService,
  ) { }

  async create(req: Request, params: any): Promise<any> {
    try {
      const exist = await this.userModel.findOne({
        mobile: params.mobile,
        is_delete:0,
      }).exec();

      if (exist) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'A user with the same mobile already exists.',
          'ERROR.BAD_REQ'
        );
      }

      params.status = global.STATUS[1];
      params.login_type_id = params.login_type_id;
      params.login_type_name = global.LOGIN_TYPE_NAME[params.login_type_id];

      const username : string = `${params.name}-${params.mobile.slice(-4)}`;
      params.username = generateUsername(username);
      params.password = generatePassword()
      const saveObj = {
        ...req['createObj'],
        ...params,
        reporting_manager_id: toObjectId(params?.reporting_manager_id)
      };
      const document = new this.userModel(saveObj);
      await document.save();

      return this.res.success('SUCCESS.CREATE');
    } catch (error) {
      return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.BAD_REQ', error?.message || 'An unexpected error occurred.');
    }
  }

  async read(req: Request, params: any): Promise<any> {
    try {
      let match: any = { is_delete: 0, login_type_id: params?.login_type_id};
      let sorting: Record<string, 1 | -1> = { _id: -1 };

      const filters = params?.filters || {};

      const salesSupportUserCount = await this.userModel.countDocuments({ ...match, login_type_id: 4 });
      const accountUserCount = await this.userModel.countDocuments({ ...match, login_type_id: 5 });

      match = { ...match, ...commonFilters(filters)};

      // Dynamic Filters
      if (params?.filters) {
        for (const key of Object.keys(params.filters)) {
          const value = params.filters[key];

          if (value !== undefined && value !== null && value !== '') {
            // Special handling for mobile (starts with)
            if (key === 'mobile') {
              match[key] = { $regex: '^' + value, $options: 'i' };
            }
            // If value is an exact match field (like ObjectId or number)
            else if (Array.isArray(value)) {
              match[key] = { $in: value };
            }
            // Default: partial match (regex)
            else {
              match[key] = { $regex: value, $options: 'i' };
            }
          }
        }
      }
      const projection : Record<string, number> = {
        jwt_app_token: 0,
        jwt_web_token: 0,
        fcm_token: 0,
      }

      const page: number = Math.max(1, parseInt(params?.page, 10) || global.PAGE);
      const limit: number = Math.max(1, parseInt(params?.limit, 10) || global.LIMIT);
      const skip: number = (page - 1) * limit;

      let query = this.userModel.find(match, projection)
      .sort(sorting)
      .skip(skip)
      .limit(limit);

      query = query.populate([
        {
          path: 'reporting_manager_id',
          select: 'name email mobile user_code'
        },
        {
          path: 'zone_id',
          select: 'option_name value label'
        },
        {
          path: 'location_id',
          select: 'option_name value label'
        }
      ]);

      const result: any = await query.exec();

      const userWiseCount: Record<string, any> = {
        salesSupportUserCount,
        accountUserCount,
      };
      const formatted = result.map((user:any) => ({
        ...user.toObject(),
        reporting_manager_name: user.reporting_manager_id?.name || null
      }));

      const data: any = {
        result: formatted,
        userWiseCount
      };

      return this.res.pagination(data, result.length, page, limit);

    } catch (error) {
      console.log('errror==============================', error)
      return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.BAD_REQ', error);
    }
  }

  async update(req: Request, params: any): Promise<any> {
    try {
      const exist = await this.userModel.findById(params._id).exec();
      if (!exist) {
        return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.BAD_REQ', 'User not found.');
      }

      const updateObj = {
        ...req['updateObj'],
        ...params,
      };

      await this.userModel.updateOne(
        { _id: params._id },
        { $set: updateObj }
      );

      return this.res.success('SUCCESS.UPDATE');
    } catch (error) {
      return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.BAD_REQ', error);
    }
  }

  async detail(req: Request, params: any): Promise<any> {
    try {
      let match: Record<string, any> = { _id: toObjectId(params._id) };

      const result = await this.userModel.findOne(match)
        .populate([
          {
            path: 'reporting_manager_id',
            select: 'name email mobile user_code'
          },
          {
            path: 'zone_id',
            select: 'option_name value label'
          },
          {
            path: 'location_id',
            select: 'option_name value label'
          }
        ])
        .exec()

      return this.res.success('SUCCESS.FETCH', result);

    } catch (error) {
      return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.BAD_REQ', error);
    }
  }

  async readDropdown(req: Request, params: any): Promise<any> {
    try {
      let match: Record<string, any> = {
        is_delete: 0,
        status: global.STATUS[1],
        login_type_id: 3,
      };

      if (params?.search) {
        const fieldsToSearch = ["name", "user_code"];
        const searchQuery = commonSearchFilter(params, fieldsToSearch);
        match = { ...match, ...searchQuery };
      }


      const users = await this.userModel.find(match, {
        _id: 1,
        name: 1,
        user_code: 1,
      }).exec()

      const result = users.map(user => ({
        label: user.name ?? '',
        value: user._id,
      }));
      return this.res.success('SUCCESS.FETCH', result);
    } catch (error) {
      return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.BAD_REQ');
    }
  }

}
