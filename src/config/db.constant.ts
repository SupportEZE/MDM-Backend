import * as dotenv from 'dotenv';
dotenv.config();
export const DB_NAMES = () => ({
  CORE_DB: process.env.CORE_DB_NAME,
});

