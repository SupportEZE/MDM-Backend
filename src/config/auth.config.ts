import { registerAs } from '@nestjs/config';
import { IsString } from 'class-validator';
import validateConfig from 'src/utils/validate-config';
import { AuthConfig } from './auth.config.type';

class EnvironmentVariablesValidator {
  @IsString()
  JWT_SECRET: string;

  @IsString()
  JWT_TOKEN_LIFE: string;

  @IsString()
  JWT_REFRESH_SECRET: string;

  @IsString()
  REFRESH_TOKEN_LIFE: string;

}

export default registerAs<AuthConfig>('auth', () => {
  validateConfig(process.env, EnvironmentVariablesValidator);

  return {
    secret: process.env.JWT_SECRET,
    expires: process.env.JWT_TOKEN_LIFE,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    refreshExpires: process.env.REFRESH_TOKEN_LIFE,
    captchaTokenHash: process.env.CAPCHA_TOKEN_HASH + new Date().getTime()
  };
});
