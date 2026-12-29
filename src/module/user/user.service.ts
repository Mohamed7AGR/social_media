import { OAuth2Client } from "google-auth-library";
import { HydratedUser, UserRepo, userRepo } from "../../database";
import { Types } from "mongoose";
import {
  IUser,
  CacheService,
  cacheService,
  cloudService,
  CloudService,
  notificationService,
  NotificationService,
  getMessage,
  langEnum,
  FriendshipStatus,
  IFriendship,
} from "../../common";
import { BadRequestExeption, ConflictExeption, NotFoundExeption } from "../../common/utils";
import { SendFriendshipRequestDto } from "./dto/user.dto";
import { FriendshipRepo, friendshipRepo } from "../../database/repo/frinedship.repo";
export class UserService {
  private readonly client: OAuth2Client;
  private userRepo: UserRepo;
  private cacheService: CacheService;
  private notificationService: NotificationService;
  private friendshipRepo: FriendshipRepo;
  private cloudService: CloudService;
  constructor() {
    this.userRepo = userRepo;
    this.cacheService = cacheService;
    this.notificationService = notificationService;
    this.client = new OAuth2Client();
    this.cloudService = cloudService;
    this.friendshipRepo = friendshipRepo;
  }

  async uploadProfileImage(
    userId: Types.ObjectId,
    file: Express.Multer.File,
  ): Promise<IUser> {
    let path = await this.cloudService.uploadLargeFile({
      folder: `profile-images/${userId}`,
      file: file,
    });
    let user = await this.userRepo.findOneAndUpdate({
      filter: { _id: userId },
      update: { image: path },
    });
    if (!user) {
      throw new NotFoundExeption("User not found");
    }
    return user.toObject();
  }

  async uploadProfileImagePresignedUrl(
    userId: Types.ObjectId,
    { fileName, contentType }: { fileName: string; contentType: string },
  ): Promise<string> {
    let { url, path } = await this.cloudService.uploadPresignedUrl({
      fileName: fileName,
      folder: `profile-images/${userId}`,
      contentType: contentType,
    });
    let user = await this.userRepo.findOneAndUpdate({
      filter: { _id: userId },
      update: { image: path },
    });
    if (!user) {
      throw new NotFoundExeption("User not found");
    }
    return url;
  }
  async sendNotification({
    token,
    title,
    body,
    imageUrl = "",
  }: {
    token: string;
    title: string;
    body: string;
    imageUrl?: string;
  }): Promise<void> {
    await notificationService.sendNotification({
      token,
      title,
      body,
      imageUrl,
    });
  }
  async sendNotifications({
    tokens,
    title,
    body,
    imageUrl = "",
  }: {
    tokens: string[];
    title: string;
    body: string;
    imageUrl?: string;
  }): Promise<void> {
    await notificationService.sendNotifications({
      tokens,
      title,
      body,
      imageUrl,
    });
  }

  async sendFriendshipRequest(
    { userId }: SendFriendshipRequestDto,
    user: HydratedUser,
  ):Promise<IFriendship> {
    if (user._id.toString() === userId.toString()) {
      throw new ConflictExeption (
        getMessage(
          langEnum.ENGLISH,
          "user.sendFriendshipRequest.yourself.error",
        ),
      );
    }
    let receiver = await this.userRepo.findById({
      id: Types.ObjectId.createFromHexString(userId),
    });
    if (!receiver) {
      throw new NotFoundExeption(
        getMessage(
          langEnum.ENGLISH,
          "user.sendFriendshipRequest.receiver.notFound",
        ),
      );
    }

    let request=await this.friendshipRepo.create({
      data: {
        senderId: user._id ,
         receiverId: receiver._id,
      },
    })
  
    return request.toJSON();
  }


}

export const userService = new UserService();
