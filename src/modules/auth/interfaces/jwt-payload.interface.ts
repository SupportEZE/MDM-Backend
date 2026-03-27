export interface JwtPayload {
  id: any;
  user_type: string;
  type: string;    // Token type (e.g., ACCESS_TOKEN or REFRESH_TOKEN)
}