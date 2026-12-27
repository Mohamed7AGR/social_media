import { OAuth2Client } from "google-auth-library";
import { UserRepo, userRepo } from "../../database";
import { Types } from "mongoose";
import {
  IUser,
  CacheService,
  cacheService,
  cloudService,
  CloudService,
  notificationService,
  NotificationService,
} from "../../common";
import { NotFoundExeption } from "../../common/utils";
export class UserService {
  private readonly client: OAuth2Client;
  private userRepo: UserRepo;
  private cacheService: CacheService;
  private notificationService: NotificationService;
  private cloudService: CloudService;
  constructor() {
    this.userRepo = userRepo;
    this.cacheService = cacheService;
    this.notificationService = notificationService;
    this.client = new OAuth2Client();
    this.cloudService = cloudService;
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
}

export const userService = new UserService();
