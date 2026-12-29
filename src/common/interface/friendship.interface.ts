import { Types } from "mongoose";
import { IUser } from "./user.interface";
import { FriendshipStatus } from "../enum";

export interface IFriendship {
  senderId: Types.ObjectId|IUser;
  receiverId: Types.ObjectId|IUser;
  status: FriendshipStatus;
  history: IFriendshipHistory[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IFriendshipHistory {
  status: FriendshipStatus;
  changedAt: Date;
}