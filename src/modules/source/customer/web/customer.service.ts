import { HttpStatus, Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { RedisService } from 'src/services/redis.service';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ResponseService } from 'src/services/response.service';
import { CustomerModel, Status } from '../models/customer.model';
import { S3Service } from 'src/shared/rpc/s3.service';
import { CustomerDocsModel } from '../models/customer-docs.model';
import { commonFilters, sendEmail, toObjectId } from 'src/common/utils/common.utils';
import { InvitationModel } from '../../invitation/models/invitation.model';
import { RpcService } from 'src/shared/rpc/rpc.service';
import { UpdateCustomerDto } from './dto/customer.dto';
import { UserModel } from '../../user/models/user.model';
import { ModuleTransactionLogModel } from 'src/modules/logs/models/module-transaction-log';
import { CustomerDraftModel } from '../models/customer-draft.model';

@Injectable()
export class CustomerService {
  constructor(
    @InjectModel(CustomerModel.name) private customerModel: Model<CustomerModel>,
    @InjectModel(CustomerDraftModel.name) private customerDraftModel: Model<CustomerDraftModel>,
    @InjectModel(UserModel.name) private userModel: Model<UserModel>,
    @InjectModel(ModuleTransactionLogModel.name) private moduleTransactionLogModel: Model<ModuleTransactionLogModel>,
    @InjectModel(CustomerDocsModel.name) private customerDocsModel: Model<CustomerDocsModel>,
    @InjectModel(InvitationModel.name) private invitationModel: Model<InvitationModel>,

    private readonly redisService: RedisService,
    private readonly res: ResponseService,
    private readonly rpcService: RpcService,
    private readonly s3Service: S3Service,
  ) { }

  async create(req: any, params: any): Promise<any> {
    try {
      const {gst_number, invitation_id, ...customerOtherData} = params;
      const invitation = await this.invitationModel.findOne({
        is_delete: 0,
        _id: toObjectId(invitation_id),
      }).lean()

      if (!invitation) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Invalid Invitation or Expired'
        );
      }

      const customerDraft = await this.customerDraftModel.findOne({invitation_id}).lean();
      if(!customerDraft) {

        const expirationTime = Number(process.env.INVITATION_EXPIRATION_TIME) || 172800000;

        const isExpired = Date.now() - new Date(invitation.created_at).getTime() > expirationTime;

        if (isExpired) {
          return this.res.error(
            HttpStatus.BAD_REQUEST,
            'Invalid Invitation or Expired'
          );
        }
      }

      const match = {gst_number, is_delete: 0}
      const existCustomer = await this.customerModel.findOne(match, {_id: 1})
        .lean()

      if(existCustomer?._id) {

        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Customer Already Registered with this GST Number.',
        );
      }
      // Create new customer
      const newCustomer = new this.customerModel({
        gst_number, invitation_id: toObjectId(invitation_id), ...customerOtherData,
        sales_support_user_id: toObjectId(invitation?.created_id)
      });

      const insert:any = await newCustomer.save();

      if(insert?._id) {
        // send mail to sales support person and reporting manager as alert && reporting manager
        await this.sendRegistrationAlertToCompanyUser(insert?.sales_support_user_id, insert?._id, insert?.company_name)
      }

      return this.res.success('SUCCESS.CREATE', { _id: insert._id});
    } catch (error) {
      console.log('erroro============', error)
      return this.res.error(
        HttpStatus.INTERNAL_SERVER_ERROR,
        'An error occurred while creating the customer',
        error.message,
      );
    }
  }

  // get reporting manager
  async getReportingManager(_id: string): Promise<any> {
    try {
      const reportingManager = await this.userModel.findOne({_id})
      return reportingManager;
    } catch (error) {
      console.log('error during getting reporting manager.')
    }
  }
  async createDraft(req: any, params: any): Promise<any> {
    try {
      const {invitation_id} = params;
      const invitation = await this.invitationModel.findOne({
        is_delete: 0,
        _id: toObjectId(invitation_id),
      }).lean()

      if (!invitation) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Invalid Invitation or Expired'
        );
      }

      const customerDraft = await this.customerDraftModel.findOne({invitation_id}).lean();
      if(!customerDraft) {
        const expirationTime = Number(process.env.INVITATION_EXPIRATION_TIME) || 172800000;

        const isExpired = Date.now() - new Date(invitation.created_at).getTime() > expirationTime;

        if (isExpired) {
          return this.res.error(
            HttpStatus.BAD_REQUEST,
            'Invalid Invitation or Expired'
          );
        }
      }

      // Create new customer draft
      const result = await this.customerDraftModel.findOneAndUpdate(
        { invitation_id },
        {
          $set: {
            customer_draft: params,
            status: 'Pending',
          }
        },
        {
          new: true,
          upsert: true
        }
      );


      return this.res.success('Data saved as draft.', { _id: result._id});
    } catch (error) {
      return this.res.error(
        HttpStatus.INTERNAL_SERVER_ERROR,
        'An error occurred while creating the customer draft.',
        error.message,
      );
    }
  }

  async readDraft(req: any, params: any): Promise<any> {
    try {
      const {invitation_id} = params;
      const invitation = await this.invitationModel.findOne({
        is_delete: 0,
        _id: toObjectId(invitation_id),
      }).lean()

      if (!invitation) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Invalid Invitation or Expired'
        );
      }

      const customerDraft = await this.customerDraftModel.findOne({invitation_id}).lean();
      const customer = await this.customerModel.findOne({invitation_id, is_delete: 0}).lean();
      if(customer) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Already Registered with this invitation link.'
        );
      }

      return this.res.success('SUCCESS.FETCH', customerDraft);
    } catch (error) {
      return this.res.error(
        HttpStatus.INTERNAL_SERVER_ERROR,
        'An error occurred while getting customer draft.',
        error.message,
      );
    }
  }

  async sendRegistrationAlertToCompanyUser(
    sales_support_user_id: string,
    customer_id: string,
    company_name: string = '',
  ): Promise<any> {

    const subject = 'Customer Onboarding Request Submitted';

    const profileLink = process.env.ROOT_PROJECT_URL +
        process.env.CUSTOMER_PROFILE_URL_PREFIX + `${customer_id}`;
    const html = `
    <p> Dear Sales Support Team,</p>

    <p> The customer ${company_name} has successfully submitted all the required details and documents for Customer Onboarding with Ozone. Kindly verify the submitted information and complete the necessary verification process at the earliest.</p>
    `;

    const user:any = await this.userModel.findOne(
      {_id: sales_support_user_id}
    ).lean()


    // get reporting manager's email
    let reportingManager:any = {};
    if(user?.reporting_manager_id) {
      reportingManager = await this.getReportingManager(user?.reporting_manager_id);
    }


    await sendEmail([user?.email, reportingManager?.email], null, null, subject, html, null);
  }

  async update(req: any, params: UpdateCustomerDto): Promise<any> {
    try {
      const { customer_id: _id, ...updateData } = params;

      const existCustomer = await this.customerModel
        .findOne({ _id }, { _id: 1 })
        .lean();

      if (!existCustomer) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Customer not exist with this id.'
        );
      }

      /**
     * Safety Layer:
     * Remove restricted fields (extra protection)
     */
      delete (updateData as any).company_name;
      delete (updateData as any).mobile;
      delete (updateData as any).gst_number;

      /**
     * Remove undefined values
     */
      const cleanUpdateObj = Object.fromEntries(
        Object.entries(updateData).filter(
          ([_, value]) => value !== undefined
        )
      );

      await this.customerModel.updateOne(
        { _id },
        { $set: cleanUpdateObj }
      );

      return this.res.success('SUCCESS.UPDATE');

    } catch (error) {
      return this.res.error(
        HttpStatus.INTERNAL_SERVER_ERROR,
        'Error during updating customer.',
        error.message
      );
    }
  }

  async read(req: Request, params: any): Promise<any> {
    try {

      const {sap_status} = params;
      let match: any = { is_delete: 0 , sap_status };

      const page = parseInt(params?.page) || global.PAGE;
      const limit = parseInt(params?.limit) || global.LIMIT;
      const skip = (page - 1) * limit;

      if (
        req['user']['login_type_id'] ===
          global.LOGIN_TYPE_ID['SALES_SUPPORT_USER']
      ) {
        match.sales_support_user_id = toObjectId(req['user']['_id']);
      }

      match = { ...match, ...commonFilters(params.filters)};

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

      const total = await this.customerModel.countDocuments(match);
      const invites = await this.customerModel
        .find(match)
        .populate([
          { path: 'gst_type_id', select: 'option_name value label' },
          // { path: 'access_type_id', select: 'option_name value label' },
          { path: 'commercial_terms.business_segment_id', select: 'option_name value label' },
          { path: 'sales_support_user_id', select: 'name email mobile designation' },
          { path: 'commercial_terms.customer_group_id', select: 'option_name value label' },
          { path: 'commercial_terms.discount_type_id', select: 'option_name value label' },
          { path: 'commercial_terms.payment_terms_id', select: 'option_name value label' }
        ])
        .sort({ _id: -1 })
        .skip(skip)
        .limit(limit);

      return this.res.pagination(invites, total, page, limit);

    } catch (error) {
      console.log('erorororo=================', error)
      return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.BAD_REQ', error);
    }
  }

  async detail(req: Request, params: any): Promise<any> {
    try {
      const result: Record<string, any> = await this.customerModel
        .findOne({ _id: toObjectId(params._id) })
        .populate([
          { path: 'gst_type_id', select: 'option_name value label' },
          // { path: 'access_type_id', select: 'option_name value label' },

          // { path: 'sales_support_users.base_location_id', select: 'option_name value label' },
          // { path: 'sales_support_users.zone_id', select: 'option_name value label' },
          //
          // { path: 'sales_person_users.base_location_id', select: 'option_name value label' },
          // { path: 'sales_person_users.zone_id', select: 'option_name value label' },

          { path: 'commercial_terms.business_segment_id', select: 'option_name value label' },
          { path: 'commercial_terms.customer_group_id', select: 'option_name value label' },
          { path: 'commercial_terms.discount_type_id', select: 'option_name value label' },
          { path: 'commercial_terms.payment_terms_id', select: 'option_name value label' }
        ])
        .lean()
        .exec();

      if (!result) return this.res.error(HttpStatus.NOT_FOUND, 'WARNINGE.DATA_NOT_FOUND');

      result.files = await this.getDocument(result._id, global.BIG_THUMBNAIL_IMAGE);

      const documents = await Promise.all(
        result?.files?.map((item) =>
          this.s3Service.getDocumentsById(this.customerDocsModel, item._id)
        ) || []
      );

      return this.res.success('SUCCESS.FETCH', result);
    } catch (error) {
      return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.BAD_REQ', error);
    }
  }

  async upload(files: Express.Multer.File[], req: any): Promise<any> {
    try {
      req.body.module_name = Object.keys(global.MODULES).find(
        key => global.MODULES[key] === global.MODULES['Customers']
      );

      let response = await this.s3Service.uploadMultiple(files, req, this.customerDocsModel);
      return this.res.success('SUCCESS.CREATE', response);
    } catch (error) {
      return this.res.error(HttpStatus.BAD_REQUEST, 'Error uploading files to S3', error?.message || error
      );
    }
  }

  async getDocument(
    id: any,
    type: typeof global.FULL_IMAGE | typeof global.THUMBNAIL_IMAGE | typeof global.BIG_THUMBNAIL_IMAGE = global.FULL_IMAGE
  ): Promise<any> {
    return this.s3Service.getDocumentsByRowId(this.customerDocsModel, id, type);
  }

  async getDocumentByDocsId(req: any, params: any): Promise<any> {
    const doc = await this.s3Service.getDocumentsById(this.customerDocsModel, params._id);
    return this.res.success('SUCCESS.FETCH', doc);
  }

  async getGstDetail(req: any, params: any): Promise<any> {
    try {
      const { gst_number, business_name = 'Temp Name', invitation_id } = params;

      const invitationExist = await this.invitationModel
        .findOne({ _id: invitation_id, is_delete: 0 })
        .lean();

      if (!invitationExist) {
        return this.res.error(
          HttpStatus.NOT_FOUND,
          `Invitation Not found.`
        );
      }

      const dailyLimit = 10;
      const dailyWindowSeconds = 60 * 60 * 24; // 1 day
      const cacheTTL = 60 * 10; // 10 minutes

      const attemptKey = `gst:invite:${invitation_id}:count`;
      const cacheKey = `gst:data:${gst_number}`;

      // 1. Check cache
      const cachedResult = await this.redisService.get(cacheKey);

      if (cachedResult) {
        return this.res.success(
          'SUCCESS.FETCH',
          JSON.parse(cachedResult)
        );
      }

      // Check current attempts
      const currentAttempts = await this.redisService.get(attemptKey);
      const attempts = currentAttempts ? parseInt(currentAttempts) : 0;

      if (attempts >= dailyLimit) {
        return this.res.error(
          HttpStatus.TOO_MANY_REQUESTS,
          `Maximum ${dailyLimit} GST verification attempts allowed per day.`
        );
      }

      // 3. Increment attempt FIRST (counts even if API fails)
      const newCount = await this.redisService.increment(attemptKey);

      if (newCount === 1) {
        await this.redisService.expire(attemptKey, dailyWindowSeconds);
      }

      // Prepare options (like your earlier code)
      const data = {
        GSTIN: gst_number,
        business_name: business_name,
      };

      let options = {
        method: 'POST',
        url: `${process.env.CASHFREE_BASE_URL}verification/gstin`,
        json: true,
        simple: false,
        data,
        headers: {
          'Content-Type': 'application/json',
          'x-client-id': process.env.X_CLIENT_ID,
          'x-client-secret': process.env.X_CLIENT_SECRET,
        }
      };

      // 5. Call API (no nested try-catch)
      const response = await this.rpcService.call(options);

      // Handle invalid GST
      if (!response || !response?.valid) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Invalid GST.',
          response
        );
      }

      // Cache valid response for 10 minutes
      await this.redisService.set(
        cacheKey,
        JSON.stringify(response),
        cacheTTL
      );


      return this.res.success('SUCCESS.FETCH', response);

    } catch (error) {

      return this.res.error(
        HttpStatus.BAD_GATEWAY,
        'GST verification service failed. Attempt counted.',
        error?.response?.data || error
      );
    }
  }

  async verifyBankDetail(req: Request, params: any): Promise<any> {
    try {
      const { bank_account, ifsc, account_name, phone } = params;

      const data = { bank_account, ifsc, account_name, phone };

      let options = {
        method: 'POST',
        url: `${process.env.CASHFREE_BASE_URL}verification/bank-account/sync`,
        json: true,
        simple: false,
        data,
        headers: {
          'Content-Type': 'application/json',
          'x-client-id': process.env.X_CLIENT_ID,
          'x-client-secret': process.env.X_CLIENT_SECRET,
        }
      };

      // Make API call and log response
      const response = await this.rpcService.call(options);

      return this.res.success('SUCCESS.OK', response);
    } catch (error) {
      return this.res.error(
        HttpStatus.BAD_REQUEST,
        'Invalid Bank Detail.',
        error?.response?.data
      );
    }
  }

  // get sales support dropdown
  async getSalesSupportDropdown(req: any, params: any): Promise<any> {
    try {
      const match = {is_delete: 0, login_type_id: params.login_type_id, status: 'Active' };
      const projection = { name: 1, location: 1, zone: 1, user_code: 1 };
      let data: any = await this.userModel
        .find(match, projection)
        .populate([
          { path: 'location_id', select: 'option_name value label' },
          { path: 'zone_id', select: 'option_name value label' },
        ])
        .lean();
      return this.res.success('SUCCESS.OK', data);
    } catch (error) {
      return this.res.error(
        HttpStatus.BAD_REQUEST,
        'Error during dropdown.',
        error?.response?.data
      );
    }
  }

  // Add Sales Support
  async addSalesSupport(req: any, params: any): Promise<any> {
    try {
      const { customer_id, data } = params;

      if (!customer_id || !Array.isArray(data) || data.length === 0) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Invalid payload.'
        );
      }

      const customer: any = await this.customerModel.findOne(
        { _id: customer_id },
        { sales_support_users: 1 }
      );

      if (!customer) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Customer not found.'
        );
      }

      const existingSalesSupports = customer.sales_support_users || [];

      // Filter only active (not deleted)
      const activeSupports = existingSalesSupports.filter(
        (s: any) => s.is_delete === 0
      );

      // Max limit check (3)
      if (activeSupports.length + data.length > 3) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Only 3 sales supports allowed per customer.'
        );
      }

      // Existing IDs (active only)
      const existingIds = activeSupports.map((s: any) =>
        s.sales_support_id?.toString()
      );

      // Request IDs
      const requestIds = data.map((item: any) =>
        item.sales_support_id?.toString()
      );

      // Duplicate check inside request
      if (new Set(requestIds).size !== requestIds.length) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Duplicate sales support IDs in request.'
        );
      }

      // Already assigned check
      for (const id of requestIds) {
        if (existingIds.includes(id)) {
          return this.res.error(
            HttpStatus.BAD_REQUEST,
            'Sales support already assigned to this customer.'
          );
        }
      }

      // Map data
      const mappedData = data.map((item: any) => ({
        _id: new Types.ObjectId(),
        sales_support_id: toObjectId(item.sales_support_id),
        base_location: item.base_location || '',
        zone: item.zone || '',
        is_delete: 0
      }));

      // ✅ Update DB
      await this.customerModel.updateOne(
        { _id: customer_id },
        {
          $push: {
            sales_support_users: { $each: mappedData }
          }
        }
      );

      return this.res.success('Sales support added successfully.');
    } catch (error) {
      return this.res.error(
        HttpStatus.BAD_REQUEST,
        'Error while adding sales support.',
        error.message
      );
    }
  }

  // get sales support
  async getSalesSupport(req: any, params: any): Promise<any> {
    try {

      const { customer_id } = params;

      if (!customer_id) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Customer id is required.'
        );
      }

      const customer = await this.customerModel
        .findOne({
          _id: toObjectId(customer_id)
        })
        .populate({
          path: 'sales_support_users.sales_support_id',
          select: 'name location_id zone_id user_code',
          populate: [
            {
              path: 'location_id',
              select: 'option_name value label'
            },
            {
              path: 'zone_id',
              select: 'option_name value label'
            }
          ]
        })
        .lean();

      if (!customer) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Customer not found.'
        );
      }

      const list =
        customer.sales_support_users?.filter(
          (item: any) => item.is_delete !== 1
        ) || [];

      return this.res.success('SUCCESS.FETCH', list);

    } catch (error) {

      return this.res.error(
        HttpStatus.BAD_REQUEST,
        'Error while fetching sales support users.',
        error.message
      );

    }
  }

  // soft delete sales support
  async deleteSalesSupport(req: any, params: any): Promise<any> {
    try {

      const { customer_id, _id } = params;

      if (!customer_id || !_id) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Invalid payload.'
        );
      }

      const result = await this.customerModel.updateOne(
        {
          _id: toObjectId(customer_id),
          "sales_support_users._id": toObjectId(_id)
        },
        {
          $set: {
            "sales_support_users.$.is_delete": 1
          }
        }
      );
      const customer = await this.customerModel.findOne(
        { _id: toObjectId(customer_id) },
        { sales_support_users: 1 }
      );

      const activeCount = customer.sales_support_users.filter(
        u => u.is_delete !== 1
      ).length;

      await this.customerModel.updateOne(
        { _id: toObjectId(customer_id) },
        {
          $set: {
            is_sales_support_assigned: activeCount > 0
          }
        }
      );
      if (result.modifiedCount === 0) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'No matching sales support user found to delete.'
        );
      }

      return this.res.success('Sales support deleted successfully.');

    } catch (error) {

      return this.res.error(
        HttpStatus.BAD_REQUEST,
        'Error while deleting sales support user.',
        error.message
      );

    }
  }

  // Add Sales Person
  async addSalesPerson(req: any, params: any): Promise<any> {
    try {
      const { email: loggedInUserEmail } = req.user;
      const { customer_id, data } = params;

      // Validate payload FIRST
      if (!customer_id || !Array.isArray(data) || data.length === 0) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Invalid payload.'
        );
      }

      // Fetch customer
      const customer: any = await this.customerModel.findOne(
        { _id: customer_id },
        { sales_person_users: 1 }
      );

      if (!customer) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Customer not found.'
        );
      }

      const existingSalesPerson = customer.sales_person_users || [];

      // Only active records
      const activeSalesPersons = existingSalesPerson.filter(
        (s: any) => s.is_delete === 0
      );

      if (activeSalesPersons.length + data.length > 3) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Only 3 sales Person allowed per customer.'
        );
      }

      // Existing IDs
      const existingIds = activeSalesPersons.map((s: any) =>
        s.sales_person_id?.toString()
      );

      // Request IDs
      const requestIds = data.map((item: any) =>
        item.sales_person_id?.toString()
      );

      // Duplicate check inside request
      if (new Set(requestIds).size !== requestIds.length) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Duplicate sales person IDs in request.'
        );
      }

      // Already assigned check
      for (const id of requestIds) {
        if (existingIds.includes(id)) {
          return this.res.error(
            HttpStatus.BAD_REQUEST,
            'Sales person already assigned to this customer.'
          );
        }
      }

      // Map data
      const mappedData = data.map((item: any) => ({
        _id: new Types.ObjectId(),
        sales_person_id: toObjectId(item.sales_person_id),
        is_hod_approval_mail: item.is_hod_approval_mail || false,
        is_delete: 0
      }));

      await this.customerModel.updateOne(
        { _id: toObjectId(customer_id) },
        {
          $push: {
            sales_person_users: { $each: mappedData }
          }
        }
      );

      return this.res.success('Sales person added successfully.');
    } catch (error) {
      return this.res.error(
        HttpStatus.BAD_REQUEST,
        'Error while adding sales person.',
        error.message
      );
    }
  }

  // Get sales person
  async getSalesPerson(req: any, params: any): Promise<any> {
    try {
      const { customer_id } = params;

      if (!customer_id) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Customer id is required.'
        );
      }

      const customer = await this.customerModel
        .findOne({
          _id: toObjectId(customer_id)
        })
        .populate({
          path: 'sales_person_users.sales_person_id',
          select: 'name location_id zone_id user_code',
          populate: [
            {
              path: 'location_id',
              select: 'option_name value label '
            },
            {
              path: 'zone_id',
              select: 'option_name value label'
            }
          ]
        })
        .lean();

      if (!customer) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Customer not found.'
        );
      }

      const list =
        customer.sales_person_users?.filter(
          (item: any) => item.is_delete !== 1
        ) || [];

      return this.res.success('SUCCESS.FETCH', list);

    } catch (error) {

      return this.res.error(
        HttpStatus.BAD_REQUEST,
        'Error while fetching sales support users.',
        error.message
      );

    }
  }

  // soft delete sales person
  async deleteSalesPerson(req: any, params: any): Promise<any> {
    try {
      const { customer_id, _id } = params;

      if (!customer_id || !_id) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Invalid payload.'
        );
      }

      const customer = await this.customerModel.findOne({_id: customer_id}, {sales_person_users: 1}).lean();

      let is_current_su_is_hod = false;
      const total_hod = customer.sales_person_users.filter((item: any) => {
        if(item.is_hod_approval_mail && item.is_delete === 0) {
          if(item._id.toString() === _id.toString()){
            is_current_su_is_hod = true
          }
          return item;
        }
      });

      if(total_hod.length === 1 && is_current_su_is_hod) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Please add at least one hod before deleting current hod sales person.'
        );
      }

      // check for at lease one is hod
      const result = await this.customerModel.updateOne(
        {
          _id: toObjectId(customer_id),
          "sales_person_users._id": toObjectId(_id)
        },
        {
          $set: { "sales_person_users.$.is_delete": 1 }
        }
      );

      if (result.modifiedCount === 0) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'No matching sales person user found to delete.'
        );
      }

      return this.res.success('Sales person deleted successfully.');
    } catch (error) {
      return this.res.error(
        HttpStatus.BAD_REQUEST,
        'Error while deleting sales person user.',
        error.message
      );
    }
  }

  // commercial apis
  async addCommercialTerms(req: any, params: any): Promise<any> {
    try {

      const { customer_id, data } = params;

      if(!customer_id || !data) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Invalid payload.'
        );
      }

      const customer: any = await this.customerModel.findOne({
        _id: toObjectId(customer_id),
      });

    if (!customer) {
      return this.res.error(
        HttpStatus.BAD_REQUEST,
        'Customer not found.'
      );
    }

    const existingCommercialTerms = customer.commercial_terms || [];

    if(existingCommercialTerms.length === 1) {
      return this.res.error(
        HttpStatus.BAD_REQUEST,
        'Commercial Term already added. Maximum One Commercial Allowed.'
      );
    }

    // Normalize IDs to string
    const existingIds = existingCommercialTerms.map((c: any) =>
      c?.business_segment_id?.toString()
    );

    if (existingIds.includes(data.business_segment_id)) {
      return this.res.error(
        HttpStatus.BAD_REQUEST,
        'Commercial term already exists for this business segment.'
      );
    }

    //Convert payload to ObjectId BEFORE saving
    const mappedData = {
      _id: new Types.ObjectId(),
      business_segment_id: toObjectId(data.business_segment_id),
      customer_group_id: toObjectId(data.customer_group_id),
      discount_type_id: toObjectId(data.discount_type_id),
      payment_terms_id: toObjectId(data.payment_terms_id),
      credit_limit: data.credit_limit || 0,
      dms_account: data.dms_account || '',
    };

    const result = await this.customerModel.updateOne(
      { _id: toObjectId(customer_id) },
      {
        $set: {
          is_account_detail_filled: true,
          is_sales_support_assigned: true,
        },
        $push: {
          commercial_terms: mappedData,
        },
      }
    );

    if (result.modifiedCount > 0) {
      let to: string[] = [];

      if (customer.sales_support_user_id) {
        const account_user = await this.userModel.findOne({ login_type_id: 5 });

        const salesSupportUser = await this.userModel.findOne({
          _id: customer.sales_support_user_id,
        });

        if (account_user?.email) to.push(account_user.email);

        if (salesSupportUser?.reporting_manager_id) {
          const reportingManagerUser = await this.userModel.findOne({
            _id: salesSupportUser.reporting_manager_id,
          });

          if (reportingManagerUser?.email) {
            to.push(reportingManagerUser.email);
          }
        }

        if (to.length) {
          const subject = `Customer Onboarding (${customer?.company_name}) – Accounts Verification Required`;

          const html = `
          <p>Dear Accounts Team,</p>
          <p>
          The Sales Support team has verified and completed the initial onboarding process.
          Kindly review the details, verify the Accounts Key, and take the necessary action to proceed further.
          </p>
          `;

          await sendEmail(to, null, null, subject, html, null);
        }
      }
    }

    return this.res.success('Commercial terms added successfully.');

  } catch (error) {
    return this.res.error(
      HttpStatus.BAD_REQUEST,
      'Error while adding commercial terms.',
      error.message
    );
  }
}


  // update commercial Term
  async updateCommercialTerm(req: any, params: any): Promise<any> {
  try {

    const { customer_id, commercial_id, data } = params;

    if (!customer_id || !commercial_id) {
      return this.res.error(
        HttpStatus.BAD_REQUEST,
        'customer_id and commercial_id are required.'
      );
    }

    const customer: any = await this.customerModel.findOne(
      {
        _id: toObjectId(customer_id),
        "commercial_terms._id": toObjectId(commercial_id)
      },
      { commercial_terms: 1 }
    );

    if (!customer) {
      return this.res.error(
        HttpStatus.BAD_REQUEST,
        'Commercial term not found for this customer.'
      );
    }

    const updatePayload: any = {};

    if (data.business_segment_id) {
      updatePayload["commercial_terms.$.business_segment_id"] =
        toObjectId(data.business_segment_id);
    }

    if (data.customer_group_id) {
      updatePayload["commercial_terms.$.customer_group_id"] =
        toObjectId(data.customer_group_id);
    }

    if (data.discount_type_id) {
      updatePayload["commercial_terms.$.discount_type_id"] =
        toObjectId(data.discount_type_id);
    }

    if (data.payment_terms_id) {
      updatePayload["commercial_terms.$.payment_terms_id"] =
        toObjectId(data.payment_terms_id);
    }

    if (data.credit_limit !== undefined) {
      updatePayload["commercial_terms.$.credit_limit"] =
        data.credit_limit;
    }

    if (data.dms_account !== undefined) {
      updatePayload["commercial_terms.$.dms_account"] =
        data.dms_account;
    }

    await this.customerModel.updateOne(
      {
        _id: toObjectId(customer_id),
        "commercial_terms._id": toObjectId(commercial_id)
      },
      {
        $set: updatePayload
      }
    );

    return this.res.success('Commercial term updated successfully.');

  } catch (error) {

    return this.res.error(
      HttpStatus.BAD_REQUEST,
      'Error while updating commercial term.',
      error.message
    );

  }
}

  async getCommercialTerms(req: any, params: any): Promise<any> {
    try {

      const { customer_id } = params;

      if (!customer_id) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Customer id is required.'
        );
      }

      const customer = await this.customerModel
        .findOne({
          _id: toObjectId(customer_id)
        })
        .populate([
          {
            path: 'commercial_terms.business_segment_id',
            select: 'option_name value'
          },
          {
            path: 'commercial_terms.customer_group_id',
            select: 'option_name value'
          },
          {
            path: 'commercial_terms.discount_type_id',
            select: 'option_name value'
          },
          {
            path: 'commercial_terms.payment_terms_id',
            select: 'option_name value'
          }
        ])
        .lean();

      if (!customer) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Customer not found.'
        );
      }

      return this.res.success('SUCCESS.FETCH', customer || []);

    } catch (error) {

      return this.res.error(
        HttpStatus.BAD_REQUEST,
        'Error while fetching commercial terms.',
        error.message
      );

    }
  }

  async deleteCommercialTerms(req: any, params: any): Promise<any> {
    try {

      const { customer_id, _id } = params;

      if (!customer_id || !_id) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Invalid payload.'
        );
      }

      const result = await this.customerModel.updateOne(
        { _id: toObjectId(customer_id) },
        {
          $pull: {
            commercial_terms: { _id: toObjectId(_id) }
          }
        }
      );

      if (result.modifiedCount === 0) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'No commercial term found to delete.'
        );
      }

      return this.res.success('Commercial term deleted successfully.');

    } catch (error) {

      return this.res.error(
        HttpStatus.BAD_REQUEST,
        'Error while deleting commercial term.',
        error.message
      );

    }
  }

  async assignSalesUsers(req: any, params: any): Promise<any> {
    try {
      const { customer_id, assign_sales_users } = params;
      const { email: loggedInUserEmail } = req.user;

      if (!customer_id || !assign_sales_users?.length) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Invalid payload.'
        );
      }

      const customer = await this.customerModel.findById(customer_id).lean();

      if (!customer) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Customer does not exist with this id.'
        );
      }

      // Map Sales Users
      const mappedSalesUsers = assign_sales_users.map((user: any) => ({
        _id: new Types.ObjectId(),
        sales_support_contact1: user.sales_support_contact1 || "",
        sales_support_contact2: user.sales_support_contact2 || "",
        sales_support_contact3: user.sales_support_contact3 || "",
        sales_person_name: user.sales_person_name || "",
        regional_sales_person: user.regional_sales_person || "",
        regional_sales_person_email: user.regional_sales_person_email || "",
        hod_email: user.hod_email || "",
        zone: user.zone || "",
        sub_zone: user.sub_zone || "",
        business_segment: user.business_segment || "",
      }));

      const verificationId = uuidv4();

      await this.customerModel.updateOne(
        { _id: customer_id },
        {
          $set: {
            is_sales_person_assigned: true,
            verification_id: verificationId
          },
          $push: {
            "form_data.assign_sales_users": {
              $each: assign_sales_users
            }
          }
        }
      );

      const {
        hod_email,
        regional_sales_person_email
      } = mappedSalesUsers[0];

      const profileLink =
        `${process.env.ROOT_PROJECT_URL}` +
          `${process.env.CUSTOMER_PROFILE_URL_PREFIX}` +
          `${customer_id}?verification_id=${verificationId}`;


      const infoSubject = 'Sales User Assigned Successfully';

      const infoHtml = `
        <p>Dear Team,</p>
        <p>Sales users have been successfully assigned to the customer.</p>
        <p>Customer ID: ${customer_id}</p>
        <br/>
        <p>Regards,<br/>Ozone Team</p>
      `;

      await sendEmail(
        loggedInUserEmail,
        [regional_sales_person_email],
        null,
        infoSubject,
        infoHtml,
        null
      );

      // to hod
      const approvalSubject = 'Customer Profile Approval Required';

      const approvalHtml = `
        <p>Dear Sales HOD,</p>
        <p>Please review and approve the customer profile by clicking the link below:</p>
        <a href="${profileLink}" target="_blank">
        View Customer Profile
        </a>
        <br/><br/>
        <p>Regards,<br/>Ozone Team</p>
      `;

      const approvalEmailResponse = await sendEmail(
        hod_email,
        [],
        null,
        approvalSubject,
        approvalHtml,
        null
      );

      if (!approvalEmailResponse) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Error during sending approval email.'
        );
      }

      return this.res.success('SUCCESS.OK');

    } catch (error) {
      return this.res.error(
        HttpStatus.BAD_REQUEST,
        'Error during assigning sales user.',
        error?.response?.data || error.message
      );
    }
  }

  async deleteAssignedSalesUser(req: Request, params: any): Promise<any> {
    try {
      const { customer_id, sales_user_id } = params;

      const existCustomer = await this.customerModel.findOne({ _id: customer_id });

      if (!existCustomer) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Customer Not exist with this id.',
        );
      }

      await this.customerModel.updateOne(
        { _id: customer_id },
        {
          $pull: {
            "form_data.assign_sales_users": {
              _id: toObjectId(sales_user_id)
            }
          }
        }
      );

      return this.res.success('Sales user deleted successfully.');
    } catch (error) {
      return this.res.error(
        HttpStatus.BAD_REQUEST,
        'Error during deleting sales user.',
        error?.response?.data
      );
    }
  }

  async sendCustomerProfileToHOD(req: any, params: any): Promise<any> {
    try {
      const {email: cc_email} = req.user;
      const { customer_id: _id } = params;

      if (!_id) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'ERROR.BAD_REQ',
          'Customer ID is required.'
        );
      }

      // Generate verification_id
      const verification_id = uuidv4();

      // Update crm_customer collection
      const customer = await this.customerModel.findByIdAndUpdate(
        _id,
        { $set: { is_sales_support_assigned: true, verification_id } },
        { new: true }
      );

      if (!customer) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'ERROR.BAD_REQ',
          'Customer not found.'
        );
      }

      // Create link
      const profileLink =
        process.env.ROOT_PROJECT_URL +
          process.env.CUSTOMER_PROFILE_URL_PREFIX +
          `${_id}?verification_id=${verification_id}`;

      // Send Email to HOD

      const to = process.env.OZONE_MDM_SALES_HOD;
      const subject = 'Customer Profile Approval Required';

      const html = `
      <p>Dear Sales HOD,</p>
      <p>Please review the customer profile by clicking the link below:</p>
      <a href="${profileLink}" target="_blank">
      View Customer Profile
      </a>
      <br/><br/>
      <p>Regards,<br/>Ozone Team</p>
      `;

      const emailResponse = await sendEmail(to, [cc_email], null, subject, html, null);

      if (!emailResponse) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'ERROR.BAD_REQ',
          'Error during sending email.'
        );
      }

      return this.res.success('Customer profile sent to Sales HOD successfully.');

    } catch (error) {
      return this.res.error(
        HttpStatus.BAD_REQUEST,
        'Error during sending customer profile to sales hod.',
        error?.message || error
      );
    }
  }

  async updateSalesHodStatus(req: Request, params: any): Promise<any> {
    try {
      const {
        customer_id: _id,
        sales_hod_status,
        verification_id,
        sales_hod_remark,
      } = params;

      const customer:any = await this.customerModel.findById(_id);
      if (!customer) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Customer not found',
          'ERROR.NOT_FOUND',
        );
      }

      // Verify token
      if (customer.verification_id !== verification_id) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Invalid or expired verification link.',
          'ERROR.INVALID_TOKEN',
        );
      }

      const oldStatus = customer.sales_hod_status;
      const oldRemark = customer.sales_hod_remark;

      // Update customer
      const updatedCustomerResult = await this.customerModel.updateOne(
        { _id },
        {
          is_hod_approved: sales_hod_status === 'Approve',
          sales_hod_status,
          sales_hod_remark,
        },
      );

      if(updatedCustomerResult.modifiedCount > 0 && sales_hod_status === 'Approve') {
        // get all sales support email
        await this.sendAlertAfterHODApproval(customer?._id);
      }

      // CREATE MODULE TRANSACTION LOG
      const logObj = {
        ...req['createObj'],
        module_id: 4,
        module_name: 'Customers',
        action: 'update',
        row_id: _id,
        created_name: 'HOD',
        changes: {
          sales_hod_status: {
            old: oldStatus,
            new: sales_hod_status,
          },
          sales_hod_remark: {
            old: oldRemark,
            new: sales_hod_remark,
          },
        },
        message: 'HOD updated sales status',
      };

      await this.moduleTransactionLogModel.insertOne(logObj);

      return this.res.success('SUCCESS.UPDATE', updatedCustomerResult);
    } catch (error) {
      return this.res.error(
        HttpStatus.BAD_REQUEST,
        'Error during sending customer profile to sales hod.',
        error?.message || error,
      );
    }
  }

  async sendAlertAfterHODApproval(customer_id: string): Promise<void> {
    try {

      const customer: any = await this.customerModel
        .findOne({ _id: toObjectId(customer_id) })
        .populate([
          {
            path: 'sales_support_users.sales_support_id',
            select: 'email'
          },
          {
            path: 'sales_person_users.sales_person_id',
            select: 'email reporting_manager_id'
          }
        ])
        .lean();

      if (!customer) return;
      const subject = 'SAP Account Code Creation Request';

      const html = `
        <p>Dear SAP Team,</p>
        <p>A new request has been received for <b>Customer Onboarding</b> with Ozone. Kindly verify the customer details as per SAP requirements and complete the process for generating the <b>SAP Account Code.</b></p>
        <br/>
      `;



      let emails: string[] = [customer.email];

      const salesSupports =
        customer.sales_support_users?.filter((s: any) => s.is_delete === 0) || [];

      salesSupports.forEach((s: any) => {
        if (s?.sales_support_id?.email) {
          emails.push(s.sales_support_id.email);
        }
      });

      const salesPersons =
        customer.sales_person_users?.filter((s: any) => s.is_delete === 0) || [];

      for (const sp of salesPersons) {
        const salesUser = sp.sales_person_id;

        if (salesUser?.email) {
          emails.push(salesUser.email);
        }

        // Reporting Manager
        if (salesUser?.reporting_manager_id) {
          const manager: any = await this.userModel
            .findOne({ _id: salesUser.reporting_manager_id }, { email: 1 })
            .lean();

          if (manager?.email) {
            emails.push(manager.email);
          }
        }
      }

      const accountUser: any = await this.userModel
        .findOne({ login_type_id: 5 }, { email: 1 })
        .lean();

      if (accountUser?.email) {
        emails.push(accountUser.email);
      }

      emails = [...new Set(emails.filter(Boolean))];



      await sendEmail(emails, null, null, subject, html, null);

    } catch (error) {
      console.log('Error in sendAlertToAllUsers:', error);
    }
  }

  async updateAccountPersonStatus(req: any, params: any): Promise<any> {
    try {

      const {
        customer_id: _id,
        account_status,
        account_remark,
      } = params;

      const existCustomer = await this.customerModel
        .findOne({_id})
        .populate({
          path: 'sales_person_users.sales_person_id',
        });

      if(!existCustomer) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Customer not exist with this id.',
        );
      }

      if(!existCustomer && existCustomer?.is_hod_approved) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Before filling Account detail hod approval is required.',
        );
      }

      const updateObj = {
        account_status,
        account_remark,
      };

      const updatedCustomerResult = await this.customerModel
        .updateOne(
          {_id},
          {
            ...updateObj,
            is_sales_support_assigned: true,
            is_account_detail_filled: true,
            is_account_approval: true
          }
        )

      const hod_emails: any = existCustomer?.sales_person_users?.map((item:any) => item?.sales_person_id?.email)

      // If HOD approval needed
      if (existCustomer?._id && updatedCustomerResult?.modifiedCount > 0 && hod_emails.length > 0) {
        // get sales support user email
        const verificationId = uuidv4();

        const sales_support_user = await this.userModel
          .findOne({_id: existCustomer.sales_support_user_id})
          .lean();

        const customer_id: any = existCustomer._id;
        await this.customerModel.updateOne(
          { _id: toObjectId(customer_id) },
          {
            $set: {
              is_sales_person_assigned: true,
              verification_id: verificationId
            },
          }
        );


        const profileLink =
          `${process.env.ROOT_PROJECT_URL}` +
            `${process.env.CUSTOMER_PROFILE_URL_PREFIX}` +
            `${customer_id}?verification_id=${verificationId}`;


        // Info mail
        await sendEmail(
          
          [sales_support_user?.email],
          [],
          null,
          'Sales User Assigned Successfully',
          `
              <p>Dear Team,</p>
              <p>Sales users have been successfully assigned to the customer.</p>
              <br/>
              <p>Regards,<br/>Ozone Team</p>
              `,
          null
        );

        // Approval mail
        const approvalEmailResponse = await sendEmail(
          [hod_emails],
          [],
          null,
          'Approval Required – New Customer Onboarding',
          `
          <p>Dear Respective Manager,</p>
          <p>The process for New Customer Onboarding with Ozone is nearly complete. Your valuable approval is required to finalize and activate the onboarding process. Kindly review and provide your approval at the earliest.</p>

          <p>Link : </p> <a href="${profileLink}" target="_blank">
          View Customer Profile
          </a>
          `,
          null
        );

        if (!approvalEmailResponse) {
          return this.res.error(
            HttpStatus.BAD_REQUEST,
            'Error during sending approval email.'
          );
        }

      return this.res.success('Sales person added successfully.');
      }
      return this.res.success('SUCCESS.CREATE', updatedCustomerResult);
    } catch (error) {
      return this.res.error(
        HttpStatus.BAD_REQUEST,
        'Error during account verification.',
        error?.response?.data
      );
    }
   }

  async verifyCustomerInfo(req: Request, params: any): Promise<any> {
    try {
      const { customer_id: _id, ...verifiedInfo } = params;

      if (!_id) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Customer ID are required.',
          'ERROR.BAD_REQ',
        );
      }

      // Find customer
      const customer = await this.customerModel.findById(_id);

      if (!customer) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Customer not found.',
          'ERROR.BAD_REQ',
        );
      }

      if(!customer && !customer?.is_account_detail_filled) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Before Sap Verification Account Information is filled.',
        );
      }

      // Merge old + new fields
      const mergedVerifiedInfo = {
        ...customer?.verified_info,
        ...verifiedInfo,
      };

      const updatedCustomerInfo = await this.customerModel.updateOne(
        { _id },
        {
          $set: {
            verified_info: mergedVerifiedInfo,
          },
        }
      );

      return this.res.success('SUCCESS.UPDATE', updatedCustomerInfo);

    } catch (error) {
      return this.res.error(
        HttpStatus.BAD_REQUEST,
        'Error during verifying customer info.',
        error?.message || error
      );
    }
  }

  async sapVerifyCustomerInfo(req: Request, params: any): Promise<any> {
    try {
      const {
        customer_id: _id,
        is_gst_detail,
        is_pan_card,
        is_bank_detail,
        is_address,
        is_contact_person,
        is_ozone_sales_support,
        is_ozone_sales_employee,
        is_credit_limit,
        is_payment_terms,
        is_business_segment,
      } = params;

      if (!_id) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Customer ID are required.',
          'ERROR.BAD_REQ',
        );
      }

      // Find customer
      const customer = await this.customerModel.findById(_id);

      if (!customer) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Customer not found.',
          'ERROR.BAD_REQ',
        );
      }

      if(!customer && !customer?.is_account_detail_filled) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Before Sap Verification Account Information is filled.',
        );
      }

      // Update verified info
      const updatedCustomerInfo = await this.customerModel.updateOne(
        { _id },
        {
          $set: {
            is_sap_verified: true,
            sap_verified_info: {
              is_gst_detail,
              is_pan_card,
              is_bank_detail,
              is_address,
              is_contact_person,
              is_ozone_sales_support,
              is_ozone_sales_employee,
              is_credit_limit,
              is_payment_terms,
              is_business_segment,
            },
          },
        }
      );

      return this.res.success('SUCCESS.UPDATE', updatedCustomerInfo);

    } catch (error) {
      return this.res.error(
        HttpStatus.BAD_REQUEST,
        'Error during verifying customer info.',
        error?.message || error
      );
    }
  }

  async sendCustomerDataToSAP(req: Request, params: any): Promise<any> {
    try {
      const {
        customer_id: _id,
      } = params;

      if (!_id) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Customer ID are required.',
          'ERROR.BAD_REQ',
        );
      }

      const sap_data = {
        sap_account_code : "CDL0001",
        payment_virtual_account: "CDLYES00001"

      }

      // Find customer
      const customer = await this.customerModel.findOne({_id, sap_status: 'Pending'});

      if (!customer) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Customer not found.',
          'ERROR.BAD_REQ',
        );
      }

      if(!customer) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Before Sap Commit Account sap must verified',
        );
      }

      // Update verified info
      const updatedCustomerInfo = await this.customerModel.updateOne(
        { _id },
        {
          $set: { sap_data, sap_status: 'Approved' },
        }
      );

      if(updatedCustomerInfo.modifiedCount > 0) {

        const subject = 'Customer Onboarding – Completed.';

        const html = `
          <p>Dear Valuable Partner,</p>

          <p>Welcome to the <strong>Ozone Family!</strong></p>

          <p>We are delighted to have you as a valued partner in our journey. Our shared vision of delivering exceptional product experiences and quality services aligns perfectly with our brand values, and we look forward to achieving great success together.</p>

          <p>At Ozone, we believe in building strong partnerships by providing premium products, marketing support, and seamless service. As our partner you will have access to a wide range of innovative solutions products to meet the evolving needs of your customers.</p>

          <table cellpadding="6" cellspacing="0" border="0">
            <tr>
              <td><strong>SAP Account Code:</strong></td>
              <td>CDL0001</td>
            </tr>
            <tr>
              <td><strong>Payment Virtual Account:</strong></td>
              <td>CDLYES00001</td>
            </tr>
          </table>

          <p>We are excited to begin this journey with you and are confident that our partnership will lead to mutual growth and success.</p>

          <p>If you have any questions or require assistance, please feel free to reach out to us.</p>

          <p>Once again, welcome aboard!</p>
        `;

        await sendEmail([customer.email], null, null, subject, html, null);
      }

      return this.res.success('SUCCESS.CREATE');

    } catch (error) {
      return this.res.error(
        HttpStatus.BAD_REQUEST,
        'Error during verifying customer info.',
        error?.message || error
      );
    }
  }


  // async sendCustomerDataToSAP(req: Request, params: any): Promise<any> {
  //   try {
  //     const { customer_id: _id } = params;
  //
  //     const customer = await this.customerModel.findOne({ _id }).lean();
  //
  //     if (!customer) {
  //       return this.res.error(
  //         HttpStatus.BAD_REQUEST,
  //         'Customer not found.'
  //       );
  //     }
  //
  //     /**
  //    * ===============================
  //    * PREPARE COMPLETE SAP PAYLOAD
  //    * ===============================
  //    */
  //
  //     const data = {
  //       CustomerCode: customer._id.toString(), // TODO: CONFIGURE IF SAP PROVIDES SEPARATE CODE
  //       CustomerName: customer.company_name,
  //       BusinessSeg: customer.nature_of_business?.split(',')[0] || '', // TODO: CONFIGURE mapping
  //       DMSGroupCode: '', // TODO: CONFIGURE
  //       DMSGroupName: '', // TODO: CONFIGURE
  //       CustomerGroup: customer.form_data?.account_info?.customer_group || '',
  //
  //       TelPhone: '', // TODO: CONFIGURE if landline available
  //       Mobile: customer.mobile || '',
  //       Email: customer.email || '',
  //       WebSite: customer.website_url || '',
  //
  //       CashOrCredit:
  //       customer.form_data?.account_info?.credit_limit > 0 ? 'Credit' : 'Cash',
  //
  //       CustomerType: 'Distributor (Advance)', // TODO: CONFIGURE
  //       SalesEmployeeCode: 'OZ-2026', // TODO: CONFIGURE FROM ENV OR USER
  //
  //       MSME: customer.is_msme_udyam ? 'Yes' : 'No',
  //       "MSMECertiNo.": customer.msme_udyam_number || '',
  //       MSMEType: '', // TODO: CONFIGURE
  //       MSMEActivity: '', // TODO: CONFIGURE
  //
  //       SecurityCheque: 'No', // TODO: CONFIGURE
  //       AxisBankVA: '', // TODO: CONFIGURE
  //       YesBankVA: '', // TODO: CONFIGURE
  //
  //       CreditLimit:
  //       customer.form_data?.account_info?.credit_limit?.toString() || '0.00',
  //
  //       CommitmentLimit: '0.00', // TODO: CONFIGURE
  //       CreditType: '', // TODO: CONFIGURE
  //
  //       Active: 'Y',
  //       Region: '', // TODO: CONFIGURE
  //       SubZone: '', // TODO: CONFIGURE
  //
  //       PaymentTerm: '100% Advance', // TODO: CONFIGURE
  //
  //       BankName: customer.bank_name || '',
  //       BankAcNo: customer.bank_account_number || '',
  //       IFSCNo: customer.bank_ifsc_code || '',
  //       PANNo: customer.pan_number || '',
  //       Remarks: '',
  //
  //       SAPUser1: '', // TODO: CONFIGURE
  //       SAPUser2: '', // TODO: CONFIGURE
  //       SAPUser3: '', // TODO: CONFIGURE
  //
  //       ControlAccount: '', // TODO: CONFIGURE (IMPORTANT FOR SAP)
  //       CompanyType: customer.company_type || '',
  //       NatureOfBusiness: customer.nature_of_business || '',
  //
  //       /**
  //      * ===============================
  //      * CONTACT PERSON ARRAY
  //      * ===============================
  //      */
  //       ContactPersonLines: [
  //         {
  //           ContactPersonName: customer.contact_person_name || '',
  //           MobileNo: customer.contact_person_mobile || '',
  //           Email: customer.contact_person_email || '',
  //           Position: customer.contact_person_designation || '',
  //         },
  //       ],
  //
  //       /**
  //      * ===============================
  //      * BILL TO ADDRESS ARRAY
  //      * ===============================
  //      */
  //       BillToAddress: [
  //         {
  //           Street: customer.bill_to_address,
  //           Block: customer.bill_to_block || '',
  //           City: customer.bill_to_city,
  //           PinCode: customer.bill_to_pincode,
  //           State: customer.bill_to_state, // TODO: MAP TO STATE CODE (UP, MH etc.)
  //           Country: 'IN',
  //           GSTNo: customer.gst_number,
  //           GSTType: customer.gst_type,
  //         },
  //       ],
  //
  //       /**
  //      * ===============================
  //      * SHIP TO ADDRESS ARRAY
  //      * ===============================
  //      */
  //       ShipToAddress: [
  //         {
  //           Street: customer.ship_to_address,
  //           Block: customer.ship_to_block || '',
  //           City: customer.ship_to_city,
  //           PinCode: customer.ship_to_pincode,
  //           State: customer.ship_to_state, // TODO: MAP TO STATE CODE
  //           Country: 'IN',
  //           GSTNo: customer.gst_number,
  //           GSTType: customer.gst_type,
  //         },
  //       ],
  //     };
  //
  //     /**
  //    * ===============================
  //    * RPC CALL
  //    * ===============================
  //    */
  //
  //     const options = {
  //       method: 'POST',
  //       url: `${process.env.SAP_BASE_URL}/CustomerMaster`, // TODO: VERIFY ENDPOINT
  //       json: true,
  //       simple: false,
  //       data,
  //       headers: {
  //         'Content-Type': 'application/json',
  //         Authorization: `Bearer ${process.env.SAP_TOKEN}`, // TODO: CONFIGURE
  //       },
  //     };
  //
  //     const response = await this.rpcService.call(options);
  //
  //     /**
  //    * ===============================
  //    * HANDLE SAP RESPONSE
  //    * ===============================
  //    */
  //
  //     if (response?.ResponseCode === '1') {
  //       await this.customerModel.updateOne(
  //         { _id },
  //         { status: Status.APPROVED }
  //       );
  //
  //       return this.res.success(
  //         'Customer successfully synced with SAP.',
  //         response
  //       );
  //     }
  //
  //     return this.res.error(
  //       HttpStatus.BAD_REQUEST,
  //       response?.ResponseDesc || 'Error while adding customer to SAP.',
  //       response
  //     );
  //
  //   } catch (error) {
  //
  //     return this.res.error(
  //       HttpStatus.BAD_REQUEST,
  //       'Error during sending customer data to SAP.',
  //       error?.response?.data || error
  //     );
  //   }
  // }

  async saveCustomerDraft(req: any, params: any): Promise<any> {
    try {

      return this.res.success('SUCCESS.CREATE', {});
    } catch (error) {
      return this.res.error(
        HttpStatus.BAD_REQUEST,
        'Error during saving customer draft.',
        error?.message || error
      );
    }

  }

}
