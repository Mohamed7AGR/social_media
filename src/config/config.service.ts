import dotenv from "dotenv";
import { resolve } from "path";

let envFile = resolve(`.env.${process.env.NODE_ENV || "development"}`);
dotenv.config({ path: envFile });
export const PORT: number = Number(process.env.PORT);
export const DB_URI: string = process.env.DB_URI!;
export const SALT_ROUNDS: number = Number(process.env.SALT_ROUNDS);
export const ENCRYPTION_KEY: string = process.env.ENCRYPTION_KEY!;
export const ENCRYPTION_IV: number = Number(process.env.ENCRYPTION_IV);
export const ENCRYPTION_ALGORITHM: string = process.env.ENCRYPTION_ALGORITHM!;
export const JWT_EXPIRES_IN: string = process.env.JWT_EXPIRES_IN!;
export const JWT_REFRESH_EXPIRES_IN: string =
  process.env.JWT_REFRESH_EXPIRES_IN!;
export const JWT_ADMIN_ACCESS_SECRET: string =
  process.env.JWT_ADMIN_ACCESS_SECRET!;
export const JWT_ADMIN_REFRESH_SECRET: string =
  process.env.JWT_ADMIN_REFRESH_SECRET!;
export const JWT_USER_ACCESS_SECRET: string =
  process.env.JWT_USER_ACCESS_SECRET!;
export const JWT_USER_REFRESH_SECRET: string =
  process.env.JWT_USER_REFRESH_SECRET!;
export const Google_Client_ID: string = process.env.Google_Client_ID!;
export const REDIS_URL: string = process.env.REDIS_URL!;
export const EMAIL_USER: string = process.env.EMAIL_USER!;
export const EMAIL_PASSWORD: string = process.env.EMAIL_PASSWORD!;
export const ALLOWED_ORIGINS: string = process.env.ALLOWED_ORIGINS!;
export const AWS_ACCESS_KEY_ID: string = process.env.AWS_ACCESS_KEY_ID!;
export const AWS_SECRET_ACCESS_KEY: string = process.env.AWS_SECRET_ACCESS_KEY!;
export const AWS_REGION: string = process.env.AWS_REGION!;
export const AWS_BUCKET_NAME: string = process.env.AWS_BUCKET_NAME!;
export const PRESIGNED_URL_EXPIRES_IN: number = Number(
  process.env.PRESIGNED_URL_EXPIRES_IN!
);
