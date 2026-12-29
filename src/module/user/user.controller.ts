import { NextFunction, Request, Response, Router } from "express";
import { userService } from "./user.service";
import {
  authMiddleware,
  cloudService,
  IFriendship,
  IResponse,
  IUser,
  successResponse,
  validation,
} from "../../common";
import { langEnum, storageEnum, tokenEnum } from "../../common/enum";
import {
  fileTypes,
  multerMiddleware,
  processFiles,
} from "../../common/middlewares/multer";
import { Types } from "mongoose";
import { sendFriendshipRequestSchema } from "./user.validation";
export const userRouter: Router = Router();

//profile image
userRouter.post(
  "/profile-image",
  authMiddleware({ tokenType: tokenEnum.ACCESS }),
  multerMiddleware({
    storageFolder: "profile-images",
    types: fileTypes.image,
    storageApproch: storageEnum.MEMROY,
  }).single("image"),
  processFiles({ types: fileTypes.image }),
  successResponse(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<IUser>> => {
      let user = await userService.uploadProfileImage(
        req.user?._id as Types.ObjectId,
        req.file as Express.Multer.File,
      );
      return {
        data: user,
        status: 200,
        message: "user.image.uploaded",
      };
    },
  ),
);

//profile image
userRouter.post(
  "/profile-image-pre",
  authMiddleware({ tokenType: tokenEnum.ACCESS }),
  successResponse(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<string>> => {
      let url = await userService.uploadProfileImagePresignedUrl(
        req.user._id,
        req.body,
      );
      return {
        data: url,
        status: 200,
        message: "user.image.uploaded",
      };
    },
  ),
);

//delete profile image
userRouter.delete(
  "/profile-image",
  authMiddleware({ tokenType: tokenEnum.ACCESS }),
  successResponse(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<void>> => {
      await cloudService.deleteFile({ key: req.user?.image as string });
      return {
        status: 200,
        message: "user.image.deleted",
      };
    },
  ),
);

//send notification
userRouter.post(
  "/send-notification",
  successResponse(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<void>> => {
       await userService.sendNotification(req.body);
      return {
        status: 200,
        message: "user.notification.sent",
      };
    },
  ),
  
  
); 
//send notifications
userRouter.post(
  "/send-notifications",
  successResponse(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<void>> => {
       await userService.sendNotifications(req.body);
      return {
        status: 200,
        message: "user.notification.sent",
      };
    },
  ),
);

userRouter.post("/send-frindship-request",
  validation((lang: langEnum) => sendFriendshipRequestSchema(lang)),
  authMiddleware({ tokenType: tokenEnum.ACCESS }),
  successResponse(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<IFriendship>> => {
      let data:IFriendship = await userService.sendFriendshipRequest(req.validate.body, req.user);
      return {
        data,
        status: 200,
        message: "user.sendFriendshipRequest.sent",
      };
    },
  ),
);