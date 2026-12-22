import { genderEnum, providerEnum, roleEnum } from "../../common";

export interface IUser {
  firstName: string;
  lastName: string;
  fullName?: string;
  email: string;
  gender: genderEnum;
  password?: string;
  image?: string;
  phone?: string;
  role: roleEnum;
  provider: providerEnum;
  confirmEmail?: boolean;
  changenCredentailAt?: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}
