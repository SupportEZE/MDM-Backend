import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ResponseService } from 'src/services/response.service';
import { Lts } from 'src/shared/translate/translate.service';
import { Like, toObjectId, commonSearchFilter } from 'src/common/utils/common.utils';
import { PostalCodeModel } from '../models/postal-code.model';


@Injectable()
export class PostalCodeService {
    constructor(
        @InjectModel(PostalCodeModel.name) private postalCodeModel: Model<PostalCodeModel>,
        private readonly res: ResponseService
    ) { }

    async read(req: Request, params: any): Promise<any> {
        try {

            let match: any = { is_delete: 0 };
            const projection = {
                updated_at: 0,
                created_unix_time: 0,
                is_delete: 0,
                created_id: 0
            };

            if (params?.filters?.customer_name) {
                const pattern = new RegExp(params.filters.customer_name, 'i');
                match.customer_name = { $regex: pattern };
            }
            if (params?.filters?.state) match.state = Like(params.filters.state);
            if (params?.filters?.district) match.district = Like(params.filters.district);
            if (params?.filters?.pincode) match.pincode = Like(params.filters.pincode);
            if (params?.filters?.city) match.city = Like(params.filters.city);

            const page = parseInt(params?.page) || global.PAGE;
            const limit = parseInt(params?.limit) || global.LIMIT;
            const skip = (page - 1) * limit;

            const total = await this.postalCodeModel.countDocuments(match);
            const data = await this.postalCodeModel.find(match, projection)
                .sort({ _id: -1 })
                .skip(skip)
                .limit(limit)

            return this.res.pagination(data, total, page, limit);
        } catch (error) {
            return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.BAD_REQ', error);
        }
    }
    async readStates(req: Request, params: any): Promise<any> {
        try {
            let match: any = {};
            const searchableFields = ['state'];
            const filters = commonSearchFilter(params.filters, searchableFields);
            match = { ...match, ...filters };
            let data: any = await this.postalCodeModel.aggregate([
                {
                    $match: match
                },
                {
                    $group: {
                        _id: "$state",
                        count: { $sum: 1 }
                    }
                },
                {
                    $sort: { _id: 1 }
                }
            ]);

            data = data.map((row: any) => {
                return {
                    label: row._id,
                    value: row._id,
                    count: row.count
                };
            });

            return this.res.success('SUCCESS.FETCH', data);
        } catch (error) {
            return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.BAD_REQ', error);
        }
    }

    async readDistricts(req: Request, params: any): Promise<any> {
        try {
            let match: any = { state: params.state };
            const searchableFields = ['district'];

            const filters = commonSearchFilter(params.filters, searchableFields);
            match = { ...match, ...filters };

            const page: number = Math.max(1, parseInt(params?.page, 10) || global.PAGE);
            const limit: number = Math.max(1, parseInt(params?.limit, 10) || global.LIMIT,100);
            const skip: number = (page - 1) * limit;

            let data: any = await this.postalCodeModel.aggregate([
                { $match: match },
                {
                    $group: {
                        _id: "$district",
                        state: { $first: "$state" },
                        count: { $sum: 1 }
                    }
                },
                { $sort: { _id: 1 } },
                { $skip: skip },
                { $limit: limit }
            ]);

            data = data.map((row: any) => ({
                label: row._id,
                value: row._id,
                state: row.state,
                count: row.count
            }));

            return this.res.success('SUCCESS.FETCH', data);
        } catch (error) {
            return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.BAD_REQ', error);
        }
    }

    async readUsingPincode(req: Request, params: any): Promise<any> {
        try {
            const data = await this.postalCodeModel.findOne({ pincode: params.pincode }).lean();
            if (!data?.pincode) return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.NOT_FOUND');
            data['country'] = 'India'
            return this.res.success('SUCCESS.FETCH', data);
        } catch (error) {
            return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.BAD_REQ', error);
        }
    }

    async create(req: any, params: any): Promise<any> {
        try {
            const exist = await this.postalCodeModel.findOne({ pincode: params.pincode }).exec();
            if (exist) return this.res.error(HttpStatus.BAD_REQUEST, 'WARNING.ALREADY_EXIST');

            const saveObj = {
                ...req['createObj'],
                ...params
            };

            const document = new this.postalCodeModel(saveObj);
            await document.save();

            return this.res.success('SUCCESS.CREATE');
        } catch (error) {
            return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.BAD_REQ', error);
        }
    }


    async update(req: any, params: any): Promise<any> {
        try {

            const postalCodeData = await this.postalCodeModel.findById(params._id).lean();
            if (!postalCodeData) return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.NOT_FOUND');
            if (params?.is_delete && postalCodeData['is_delete'] === params?.is_delete) return this.res.error(HttpStatus.BAD_REQUEST, 'WARNING.ALREADY_DELETE');

            // Prevent updating with the same values
            if (
                postalCodeData.city === params.city &&
                postalCodeData.pincode === params.pincode &&
                postalCodeData.state === params.state &&
                postalCodeData.district === params.district
            ) {
                return this.res.error(HttpStatus.BAD_REQUEST, 'WARNING.ALREADY_UPDATED');
            }

            const updateObj = {
                ...req['updateObj'],
                ...params
            };

            const updatedDocument = await this.postalCodeModel.updateOne(
                { _id: params._id },
                updateObj
            );
            return this.res.success('SUCCESS.UPDATE', updatedDocument);
        } catch (error) {
            return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.BAD_REQ', error);
        }
    }


}
