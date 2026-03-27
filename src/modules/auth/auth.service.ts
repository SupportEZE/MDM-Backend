import { HttpException, BadRequestException, ForbiddenException, HttpStatus, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { AllConfigType } from 'src/config/config.type';
import { AuthTokenDto } from './dto/auth.token.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UserModel } from './models/user.model';
import { RedisService } from 'src/services/redis.service';
import { ResponseService } from 'src/services/response.service';
import { IpModel, IpStatus } from './models/ip.model';
import * as fs from 'fs';
import * as path from 'path';
import * as jose from 'jose';
import { ControlService } from 'src/modules/control/control.service';
import { Environment } from 'src/config/app.config';
import { IpLogModel } from './models/ip-log.model';
import * as useragent from 'useragent';
import * as geoip from 'geoip-lite';
import { TokenType } from 'src/constants/token.type';

const enum loginTokenType {
  APP = 'app',
  WEB = 'web'
}

const enum tokenKeys {
  APP = 'jwt_app_token',
  WEB = 'jwt_web_token'
}

@Injectable()
export class AuthService {
  private privateKey: string;
  private publicKey: string;
  private keyId = global.KEY_ID;

  constructor(
    private jwtService: JwtService,
    private configService: ConfigService<AllConfigType>,
    @InjectModel(UserModel.name) private userModel: Model<UserModel>,
    @InjectModel(IpModel.name) private ipModel: Model<IpModel>,
    @InjectModel(IpLogModel.name) private ipLogModel: Model<IpLogModel>,
    private redisService: RedisService,
    private res: ResponseService,
    private readonly controlService: ControlService,

  ) {
    this.privateKey = fs.readFileSync(path.resolve(`${process.cwd()}/private.pem`), 'utf8');
    this.publicKey = fs.readFileSync(path.resolve(`${process.cwd()}/public.pem`), 'utf8');
  }


  async webLogin(req: any, body: any): Promise<any> {
    try {
      await this.blockIp(req);
      if (process.env.NODE_ENV !== Environment.LOCAL) {
        const log_id = await this.ipLog(req, body);
        body.log_id = log_id.inserted_id;
      }

      let where: any;
      where = { username: body.username, password: body.password, is_delete: 0, status: global.STATUS[1] };

      let data: any

      data = await this.userModel.findOne(where, {
        name: 1,
        designation: 1,
        _id: 1,
        customer_name: 1,
        login_type_id: 1,
        login_type_name: 1,
        ip_bypass_date: 1,
        mobile: 1
      }).lean();

      if (!data) {
        return this.res.error(HttpStatus.NOT_FOUND, 'AUTH.USER_NOT_FOUND');
      }

      if (![2, 3, 4, 5].includes(data.login_type_id)) {
        return this.res.error(HttpStatus.NOT_FOUND, 'AUTH.LOGIN_NOT_ALLOWED');
      }
      data.token_type = global.PLATFORM[2];
      let token = await this.createAccessToken(data);

      data.token = token.accessToken;
      data.next_api_path = global.AUTHRIZATION_API_PATH;
      if (process.env.NODE_ENV !== Environment.LOCAL) {
        data.session_id = body.log_id;
        await this.updateIpLog({ user: data, token, session_id: body.log_id });
      }

      return this.res.success('AUTH.LOGIN', data);

    } catch (error) {
      throw new BadRequestException(error.message || 'Login failed');
    }
  }

  async createAccessToken(data: any): Promise<AuthTokenDto> {
    try {
      const secret = this.configService.getOrThrow('auth.secret', { infer: true });
      const accessTokenExpiresIn = Number(this.configService.get<string>('auth.expires', { infer: true }));
      const refreshTokenExpiresIn = Number(this.configService.get<string>('auth.refreshExpires', { infer: true }));

      if (isNaN(accessTokenExpiresIn) || accessTokenExpiresIn <= 0) {
        throw new Error('Invalid access token expiresIn value');
      }

      if (isNaN(refreshTokenExpiresIn) || refreshTokenExpiresIn <= 0) {
        throw new Error('Invalid refresh token expiresIn value');
      }

      let accessToken = await this.jwtService.signAsync(
        {
          id: data._id,
          type: TokenType.ACCESS_TOKEN,
          token_type: data.token_type
        },
        {
          secret,
          expiresIn: accessTokenExpiresIn,
        }
      );

      let refreshToken = await this.jwtService.signAsync(
        {
          id: data._id,
          type: TokenType.REFRESH_TOKEN,
          token_type: data.token_type

        },
        {
          secret,
          expiresIn: refreshTokenExpiresIn,
        }
      );

      const accessTokenExpirationTime: number = Date.now() + accessTokenExpiresIn * 1000;
      const refreshTokenExpirationTime: number = Date.now() + refreshTokenExpiresIn * 1000;
      return new AuthTokenDto({
        accessToken,
        refreshToken,
        token_type: TokenType.ACCESS_TOKEN,
        accessTokenExpiresIn: accessTokenExpirationTime,
        refreshTokenExpiresIn: refreshTokenExpirationTime,
      });
    } catch (error) {
      throw error;
    }
  }

  async getJwks() {
    try {
      const publicKeyObject = await jose.importSPKI(this.publicKey, 'RS256');
      const jwk = await jose.exportJWK(publicKeyObject);
      return {
        keys: [
          {
            ...jwk,
            kid: this.keyId,
            alg: 'RS256',
            use: 'sig',
          },
        ],
      };
    } catch (error) {
      throw error;
    }
  }

  async accountLocked(body: any): Promise<any> {
    try {
      const redisKey = `loginAttempts:${body.mobile}`;
      const attempts = await this.redisService.get(redisKey);
      if (attempts && parseInt(attempts) >= global.MAX_LOGIN_ATTEMPT) return this.res.error(HttpStatus.BAD_REQUEST, 'AUTH.MAX_ATTEMPT_ERR');
      if (attempts) {
        await this.redisService.set(redisKey, (parseInt(attempts) + 1).toString(), global.EXPIRY_TIME, true);
      } else {
        await this.redisService.set(redisKey, '1', global.EXPIRY_TIME, true);
      }
    } catch (error) {
      throw error;
    }
  }

  async logout(req: Request, body: any): Promise<any> {
    try {
      let tokenKey: any;
      if (body.platform === global.PLATFORM[1]) tokenKey = 'jwt_app_token';
      if (body.platform === global.PLATFORM[2]) tokenKey = 'jwt_web_token';
      const updateObject = {};
      updateObject[tokenKey] = null;
      let match: Record<string, any> = {
        is_delete: 0,
        _id: req['user']['_id']
      }
      let data: Record<string, any> = await this.userModel.findOne(match).lean();
      // if (!data) {
      //   data = await this.customerModel.findOne(match).lean();
      //   await this.customerModel.updateOne({ _id: req['user']['_id'] }, updateObject);
      // }
      const session_params = { user: { _id: req['user']['_id'] } }
      await this.userModel.updateOne({ _id: req['user']['_id'] }, updateObject);
      return this.res.success('AUTH.LOGOUT');
    } catch (error) {
      throw error
    }

  }

  async deviceInfo(req: Request, params: any): Promise<any> {
    try {
      const updateeObj = {
        ...req['updateObj'],
        ...params,
      };
      if (req['user']['login_type_id'] === 4) {
        await this.userModel.updateOne(
          { _id: req['user']['_id'] },
          updateeObj
        );
      } else {
        // await this.customerModel.updateOne(
        //   { _id: req['user']['_id'] },
        //   updateeObj
        // );
      }
      return this.res.success('SUCCESS.UPDATE');
    } catch (error) {
      throw error
    }

  }

  async ipLog(req: Request, params: any): Promise<any> {
    try {
      const agent = useragent.parse(req.headers['user-agent']);

      let ip =
        (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
        req['ip'] ||
        req['socket']?.remoteAddress;

      if (ip?.startsWith('::ffff:')) {
        ip = ip.replace('::ffff:', '');
      }
      const geo = geoip.lookup(ip);

      const log = {
        ip,
        created_at: new Date(),
        endpoint: req?.url,
        method: req?.method,
        geo: geo || null,
        login_status: params.status ?? 'success',
        userAgent: {
          browser: agent?.toAgent(),
          os: agent?.os?.toString(),
          device: agent?.device?.toString(),
        },
      }
      const ipLog = new this.ipLogModel(log);
      const savedLog = await ipLog.save();
      return { inserted_id: savedLog._id, ip: ip }

    } catch (error) {
      throw error;
    }
  }

  async updateIpLog(params: any): Promise<any> {
    try {
      const updateIpLog = {
        access_token: params.token.accessToken,
        refresh_token: params.token.refreshToken,
        access_expiry: params.token.accessTokenExpiresIn,
        refresh_expiry: params.token.refreshTokenExpiresIn,
        login_id: params.user._id,
        login_name: params.user.name ? params.user.name : params.user.customer_name,
        login_type_id: params.user.login_type_id,
        is_revoked: false,
      };

      await this.ipLogModel.updateOne(
        { _id: params.session_id },
        { $set: updateIpLog }
      );
      return
    } catch (error) {
      throw error;
    }
  }

  private async blockIp(req: Request): Promise<void> {
    try {
      const control = await this.controlService.read(req);
      if (control?.ip_block) {
        let ip =
          (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
          req['ip'] ||
          req['socket']?.remoteAddress;

        if (ip?.startsWith('::ffff:')) {
          ip = ip.replace('::ffff:', '');
        }

        const match: Record<string, any> = { ip };
        match.status = IpStatus.BLOCK;
        const isBlocked = await this.ipModel.findOne(match);
        if (isBlocked) {
          const body = { status: 'suspicious' }
          await this.ipLog(req, body)
          throw new ForbiddenException('Access denied--IP blocked Contact Support.');
        }
      }
    } catch (error) {
      throw error;
    }
  }

  async validateToken(req: Request): Promise<any> {
    try {

      await this.blockIp(req)

      if (!req?.headers['authorization']) return this.res.error(HttpStatus.UNAUTHORIZED, 'AUTH.INVALID_TOKEN', 0);
      let accessToken = req.headers['authorization'].replace('Bearer ', '');

      if (!accessToken) {
        return this.res.error(HttpStatus.UNAUTHORIZED, 'AUTH.INVALID_TOKEN', 1);
      }
      // accessToken = await this.cryptoService.decrypt(accessToken, global.TOKEN_ENC_EXPIRY);
      let payload: any;
      let tokenType: any = null;
      try {
        const publicKey = await jose.importSPKI(this.publicKey, 'RS256');
        const result = await jose.jwtVerify(accessToken, publicKey, {
          algorithms: ['RS256'],
          audience: global.AUDIENCE,
        });
        payload = result.payload;
        tokenType = payload?.sub?.token_type
      } catch (err) {
        try {
          payload = await this.jwtService.verifyAsync(accessToken, {
            secret: this.configService.getOrThrow('auth.secret', { infer: true }),
          });
          tokenType = payload?.token_type
        } catch (err2) {
          return this.res.error(HttpStatus.UNAUTHORIZED, 'AUTH.INVALID_TOKEN', 3);
        }
      }
      const _id: any = payload.sub?._id || payload.id
      const exp: any = payload?.exp || payload.sub?.exp
      let user: any = await this.userModel.findOne({ _id }).lean();
      // if (!user) {
      //   user = await this.customerModel.findOne({ _id }).lean();
      // }

      if (!user) {
        return this.res.error(HttpStatus.UNAUTHORIZED, 'AUTH.INVALID_TOKEN', 4);
      }

      const source = req?.headers['source-endpoint'] || null

      if (!req.url.includes('auth')) {
        const isAppSource = source.includes(loginTokenType.APP);
        const isValidToken =
          (isAppSource && tokenType === loginTokenType.APP) ||
          (!isAppSource && tokenType === loginTokenType.WEB);

        if (!isValidToken) {
          return this.res.error(HttpStatus.UNAUTHORIZED, 'AUTH.INVALID_TOKEN'), 5;
        }
      }

      if (process.env.NODE_ENV !== Environment.PRODUCTION) {
        if (tokenType === loginTokenType.APP && !user[tokenKeys.APP]) {
          return this.res.error(HttpStatus.UNAUTHORIZED, 'AUTH.INVALID_TOKEN', 6);
        }

        if (tokenType === loginTokenType.WEB && !user[tokenKeys.WEB]) {
          return this.res.error(HttpStatus.UNAUTHORIZED, 'AUTH.INVALID_TOKEN', 7);
        }
      } else {
        if (tokenType === loginTokenType.APP && (!user[tokenKeys.APP] || accessToken !== user[tokenKeys.APP])) {
          return this.res.error(HttpStatus.UNAUTHORIZED, 'AUTH.INVALID_TOKEN', 8);
        }

        if (tokenType === loginTokenType.WEB && (!user[tokenKeys.WEB] || accessToken !== user[tokenKeys.WEB])) {
          return this.res.error(HttpStatus.UNAUTHORIZED, 'AUTH.INVALID_TOKEN', 9);
        }
      }

      const ip_log = await this.ipLogModel.findOne({ access_token: accessToken }, { is_revoked: 1 });
      if (ip_log?.is_revoked) {
        return this.res.error(HttpStatus.UNAUTHORIZED, 'AUTH.INVALID_TOKEN', 12);
      }
      user.exp = exp;
      return this.res.success('AUTH.TOKEN_VERIFIED', user);
    } catch (error) {
      return this.res.error(HttpStatus.INTERNAL_SERVER_ERROR, 'AUTH.ERROR', error);
    }
  }
}
