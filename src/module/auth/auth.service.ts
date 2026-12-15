import { RegisterDto } from "./dto/register.dto";
import { userModel, HydratedUser } from "../../database";
import { Model } from "mongoose";
import { IUser } from "../../common";

export class AuthService {
  userModel: Model<IUser>;
  constructor() {
    this.userModel = userModel;
  }
  async register(data: RegisterDto): Promise<IUser> {
    const user: HydratedUser = await this.userModel.create(data);
    return user.toObject();
  }
}

export const authService = new AuthService();
