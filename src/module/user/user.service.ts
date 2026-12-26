import { OAuth2Client } from "google-auth-library";
import { UserRepo, userRepo } from "../../database";
import { Types } from "mongoose";
import {
  IUser,
  CacheService,
  cacheService,
  cloudService,
  CloudService,
} from "../../common";
import { NotFoundExeption } from "../../common/utils";
export class UserService {
  private readonly client: OAuth2Client;
  userRepo: UserRepo;
  cacheService: CacheService;
  cloudService: CloudService;
  constructor() {
    this.userRepo = userRepo;
    this.cacheService = cacheService;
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
}

export const userService = new UserService();
