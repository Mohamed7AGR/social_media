import { IUser } from "../../common";
import { userModel } from "../../database";
import { BaseRepo } from "./base.repo";

export class UserRepo extends BaseRepo<IUser> {
  constructor() {
    super(userModel);
  }
}
export const userRepo = new UserRepo();
