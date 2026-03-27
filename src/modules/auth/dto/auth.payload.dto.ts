export interface JwtPayload {
  username: string;
  password: string   // User's password from the JWT token
  token_type: string;    // Token type (e.g., ACCESS_TOKEN or REFRESH_TOKEN)
}