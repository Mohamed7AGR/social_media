import { IFriendship } from "../../common";
import { friendshipModel } from "../models/frinedship.models";
import { BaseRepo } from "./base.repo";

export class FriendshipRepo extends BaseRepo<IFriendship> {
  constructor() {
    super(friendshipModel);
  }
}
export const friendshipRepo = new FriendshipRepo();
