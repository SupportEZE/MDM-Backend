import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ResponseService } from 'src/services/response.service';
import { Model } from 'mongoose';
import { InvitationModel } from './models/invitation.model';
import { RpcService } from 'src/shared/rpc/rpc.service';
import { getInvitationEmailBody, sendEmail, toObjectId } from 'src/common/utils/common.utils';
import { CustomerModel } from '../customer/models/customer.model';
import { UserModel } from '../user/models/user.model';

@Injectable()
export class InvitationService {
  constructor(
    @InjectModel(InvitationModel.name)
    private invitationModel: Model<InvitationModel>,
    @InjectModel(CustomerModel.name)
    private customerModel: Model<CustomerModel>,
    @InjectModel(UserModel.name)
    private userModel: Model<UserModel>,
    private readonly res: ResponseService,
    private readonly rpcService: RpcService,
  ) { }

  async create(req: any, params: any): Promise<any> {
    try {
      const {login_type_id, reporting_manager_id, email: senderEmail} = req.user;
      console.log('req-------------------', req.user)
      const {mobile, email, email_cc} = params;

      if(!mobile || !email) {
        return this.res.error(
          HttpStatus.BAD_REQUEST,
          'Either Email or mobile number is required.',
        );
      }
      const saveObj: Record<string, any> = {
        ...req['createObj'],
        mobile,
        email,
        email_cc,
      };

      const document = new this.invitationModel(saveObj);
      const insert = await document.save();

      if(insert?._id) {

        if(insert?.mobile){
          // Send Whatsapp Invitation
          const res = await this.sendWhatsappMessage({
            whatsappParams: {
              org_id: 6,
              provider: 'pinnacle',
              service_type: 'whatsapp',
              msg_type: 'dynamic_text',
              payload: {
                templateName: 'customer_invitation_link',
                mobile: mobile,
                parameters: [],
                button_parameters: [
                  {
                    type: "button",
                    sub_type: "url",
                    index: "0",
                    parameters: [
                      {
                        type: "text",
                        text: process.env.INVITATION_URL_PREFIX + insert._id
                      }
                    ]
                  }
                ],
              },
            },
          });

          if(res?.messages?.length > 0 && res.messages[0]?.id){
            await this.invitationModel .updateOne(
              {_id: insert?._id},
              {
                $set: { meta_msg_id: res.messages[0].id, is_whatsapp_sent: true }
              }
            )
          } else {
            return this.res.error(
              HttpStatus.BAD_REQUEST,
              'ERROR.BAD_REQ',
              'Error during sending Whatsapp message.'
            );
          }
        }

        if(insert?.email){
          const auth = {
            SMTP_HOST: 'gmail',
            SMTP_PORT: 587,
            EMAIL_USER: process.env.OZONE_EMAIL,
            EMAIL_PASS: process.env.OZONE_PASS,
          };

          const to = insert?.email;
          const subject = 'Action Required: Complete Your Registration Details (Ozone)';
          const html = getInvitationEmailBody({
            invitation_link: process.env.ROOT_PROJECT_URL + process.env.INVITATION_URL_PREFIX + insert._id
          });
          const emailResponse = await sendEmail(to, email_cc, null, subject, html, auth);

          if(emailResponse){
            await this.invitationModel .updateOne(
              {_id: insert?._id},
              {
                $set: { is_mail_sent: true }
              }
            )
          } else {
            return this.res.error(
              HttpStatus.BAD_REQUEST,
              'ERROR.BAD_REQ',
              'Error during sending email.'
            );
          }
        }


        // send mail to login sales user && L1 manager simple alert
        if ( req['user']['login_type_id'] === global.LOGIN_TYPE_ID['SALES_SUPPORT_USER']) {

          const auth = {
            SMTP_HOST: 'gmail',
            SMTP_PORT: 587,
            EMAIL_USER: process.env.OZONE_EMAIL,
            EMAIL_PASS: process.env.OZONE_PASS,
          };

          let to = [senderEmail];

          if(reporting_manager_id) {
            //get reporting manager mail
            const reportingManager:any = await this.getReportingManager(reporting_manager_id);
            to = [...to, reportingManager.email];
          }
          const subject = 'Registration Link Sent';

          const html = `
          <p>Hello,</p>

          <p>Registration link has been successfully sent to the customer.</p>

          <p><strong>Customer Details:</strong></p>
          <ul>
          ${insert?.mobile ? `<li>Mobile: ${insert.mobile}</li>` : ''}
          ${insert?.email ? `<li>Email: ${insert.email}</li>` : ''}
          </ul>

          <p>Regards,<br/>Ozone Team</p>
          `;
          console.log('toooooooo====================', to)

          await sendEmail(to, null, null, subject, html, auth);
        }

        return this.res.success('SUCCESS.CREATE');

      } else {
        return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.BAD_REQ', 'Invitation not created');
      }

    } catch (error) {
      return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.BAD_REQ', error);
    }
  }

  async getReportingManager(_id: string): Promise<any> {
    try {
      const reportingManager = await this.userModel.findOne({_id})
      return reportingManager;
    } catch (error) {
      console.log('error during getting reporting manager.')
    }
  }

  async sendWhatsappMessage(payload:any): Promise<any> {
    try {
      // shared project URl
      let options = {
        method: 'POST',
        url: `${process.env.SHARED_PROJECT_URL}/whatsapp-api/send-message`,
        json: true,
        simple: false,
        data: payload?.whatsappParams,
        headers: {
        },
      };
      const data=await this.rpcService.call(options);
      return data;
    } catch (error) {
      throw error;
    }
  }

  async readInvites(req: Request, params: any): Promise<any> {
    try {
      let baseMatch: any = { is_delete: 0 };

      if (
        req['user']['login_type_id'] ===
          global.LOGIN_TYPE_ID['SALES_SUPPORT_USER']
      ) {
        baseMatch.created_id = toObjectId(req['user']['_id']);
      }

      let match: any = { ...baseMatch };

      const activeTab = params?.activeTab;
      const page = parseInt(params?.page) || global.PAGE;
      const limit = parseInt(params?.limit) || global.LIMIT;
      const skip = (page - 1) * limit;

      const expirationTime =
        Number(process.env.INVITATION_EXPIRATION_TIME) || 172800000;

      const expiryDate = new Date(Date.now() - expirationTime);

      if (params?.filters) {
        const regexFields = ['mobile', 'email'];
        for (const key of regexFields) {
          if (params.filters[key]) {
            match[key] =
              key === 'mobile'
                ? { $regex: '^' + params.filters[key], $options: 'i' }
                : { $regex: params.filters[key], $options: 'i' };
          }
        }
      }

      const acceptedIds = await this.customerModel.distinct('invitation_id');

      if (activeTab === 'Pending') {
        match.created_at = { $gte: expiryDate };
        match._id = { $nin: acceptedIds };
      }

      if (activeTab === 'Expired') {
        match.created_at = { $lt: expiryDate };
        match._id = { $nin: acceptedIds };
      }

      if (activeTab === 'Accepted') {
        match._id = { $in: acceptedIds };
      }

      const invites = await this.invitationModel
        .find(match)
        .sort({ _id: -1 })
        .skip(skip)
        .limit(limit);

      const pendingCount = await this.invitationModel.countDocuments({
        ...baseMatch,
        created_at: { $gte: expiryDate },
        _id: { $nin: acceptedIds },
      });

      const expiredCount = await this.invitationModel.countDocuments({
        ...baseMatch,
        created_at: { $lt: expiryDate },
        _id: { $nin: acceptedIds },
      });

      const acceptedCount = await this.invitationModel.countDocuments({
        ...baseMatch,
        _id: { $in: acceptedIds },
      });

      const tabCount = {
        Pending: pendingCount,
        Expired: expiredCount,
        Accepted: acceptedCount,
      };

      const data: any = {
        result: invites,
        tabCount,
      };

      return this.res.pagination(data, invites.length, page, limit);

    } catch (error) {
      return this.res.error(
        HttpStatus.BAD_REQUEST,
        'ERROR.BAD_REQ',
        error
      );
    }
  }

  async validateInvitation(req: Request, params: any): Promise<any> {
    try {
      const {_id} = params;
      const match = {
        is_delete: 0,
        _id,
      }
      const projection = {created_at: 1}

      const invitation = await this.invitationModel
        .findOne(match, projection)
        .lean();

      if (!invitation) {
        return this.res.error(
          HttpStatus.NOT_FOUND,
          'Invitation Not Found.'
        );
      }

      // 48 hours default expiration time in ms
      const expirationTime = Number(process.env.INVITATION_EXPIRATION_TIME) || 172800000;

      const isExpired = Date.now() - new Date(invitation.created_at).getTime() > expirationTime;

      if (isExpired) {
        return this.res.error(
          HttpStatus.GONE,
          'Invitation Expired.'
        );
      }

      return this.res.success('SUCCESS.FETCH', {
        valid: true,
        created_at: invitation.created_at,
      });
    } catch (error) {
      return this.res.error(HttpStatus.BAD_REQUEST, 'ERROR.BAD_REQ', error);
    }
  }

}
