import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { CryptoService } from '../services/crypto.service';
import { CRYPTO_KEY } from 'src/decorators/crypto.decorator';
import { toObjectId } from 'src/common/utils/common.utils';
import { ControlService } from 'src/modules/control/control.service';


@Injectable()
export class CryptoInterceptor implements NestInterceptor {
  constructor(
    private readonly cryptoService: CryptoService,
    private readonly reflector: Reflector,
    private controlService: ControlService,

  ) { }

  async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest();
    const acceptLanguage = request.headers['accept-language'] || 'en'; // Default to 'en' if no header is provided
    request.language = acceptLanguage; // Attach the language to the request object
    const cryptoOptions = this.reflector.get(CRYPTO_KEY, context.getHandler()) || { encrypt: true, decrypt: true };
    if (request.headers.authorization) {
      const createEntryObj = {
        created_id: toObjectId('6842b4ad3a3ffe93bc34f714'),
        created_name: '',
        source: 'web'
      }
      const updateEntryObj = {
        updated_id: toObjectId('6842b4ad3a3ffe93bc34f714'),
        updated_name: ''
      }
      request.createObj = createEntryObj;
      request.updateObj = updateEntryObj;
      if (request?.user) {
        const createEntryObj = {
          created_id: request.user._id,
          created_name: request?.user?.name || request.user.customer_name,
          source: request?.url?.includes('app-') ? 'app' : 'web'
        }
        request.createObj = createEntryObj;
        const updateEntryObj = {
          updated_id: request.user._id,
          updated_name: request?.user?.name || request.user.customer_name
        }
        request.updateObj = updateEntryObj;
      }
    }


    const control = await this.controlService.read(request)
    if (!control?._crypto?.[process.env.NODE_ENV]?.api) return next.handle();

    if (cryptoOptions?.decrypt && request.body?.encryptedData) {
      try {
        request.body = this.cryptoService.decrypt(request.body.encryptedData);
      } catch (error) {
        throw new Error('Invalid encrypted data');
      }
    }
    return next.handle().pipe(
      map((data) =>
        cryptoOptions.encrypt
          ? { encryptedData: this.cryptoService.encrypt(data, true) }
          : data,
      ),
    );
  }
}
