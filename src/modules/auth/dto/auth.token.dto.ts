import { IsNumber, IsString } from 'class-validator';

export class AuthTokenDto {
  @IsString()
  accessToken: string;

  @IsString()
  refreshToken: string;

  @IsString()
  token_type: string;

  @IsString()
  accessTokenExpiresIn: number;  // Expiration time for access token as a formatted string

  @IsString()
  refreshTokenExpiresIn: number; // Expiration time for refresh token as a formatted string

  constructor(data: { 
    accessToken: string; 
    refreshToken: string; 
    token_type: string; 
    accessTokenExpiresIn: number; 
    refreshTokenExpiresIn: number; 
  }) {
    this.accessToken = data.accessToken;
    this.refreshToken = data.refreshToken;
    this.token_type = data.token_type;
    this.accessTokenExpiresIn = data.accessTokenExpiresIn;
    this.refreshTokenExpiresIn = data.refreshTokenExpiresIn;
  }
}
