import bcrypt from "bcrypt";
import { SALT_ROUNDS } from "../../config/config.service";
export const hashPassword = async ({ plainText }: { plainText: string }) => {
  return await bcrypt.hash(plainText, SALT_ROUNDS);
};
export const comparePassword = async ({ plainText, encrypted }: { plainText: string, encrypted: string }) => {
  return await bcrypt.compare(plainText, encrypted);
};
