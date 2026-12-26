import { NextFunction, Request, Response, Router } from "express";
import { authService } from "./auth.service";
import {
  cloudService,
  IPagination,
  IResponse,
  IUser,
  successResponse,
  validation,
} from "../../common";
import { langEnum, storageEnum } from "../../common/enum";
import {
  confirmEmailSchema,
  loginSchema,
  signupSchema,
} from "./auth.validation";
import {
  fileTypes,
  multerMiddleware,
  processFiles,
} from "../../common/middlewares/multer";
export const authRouter: Router = Router();

authRouter.post(
  "/register",
  validation((lang: langEnum) => signupSchema(lang)),
  successResponse(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<IUser>> => {
      const data = await authService.register(req.validate.body);
      return { data: data, status: 201, message: "signup.success" };
    },
  ),
);

authRouter.get(
  "/profile/:id",
  successResponse(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<IUser>> => {
      const data = await authService.profile(
        req.params.id as unknown as string,
      );
      return { data: data, status: 200, message: "profile.success" };
    },
  ),
);

authRouter.get(
  "/users",
  successResponse(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<IPagination<IUser>>> => {
      const data = await authService.getUsers(
        req.query.page as unknown as number,
        req.query.limit as unknown as number,
      );
      return { data: data, status: 200, message: "users.success" };
    },
  ),
);

authRouter.post(
  "/confirm-email",
  validation((lang: langEnum) => confirmEmailSchema(lang)),
  successResponse(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<IUser>> => {
      const data = await authService.confirmEmail({
        email: req.validate.body.email,
        otp: req.validate.body.otp,
      });
      return { data: data, status: 200, message: "confirm-email.success" };
    },
  ),
);

authRouter.post(
  "/login",
  validation((lang: langEnum) => loginSchema(lang)),
  successResponse(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<IUser>> => {
      const data = await authService.login(req.validate.body);
      return { data: data, status: 200, message: "login.success" };
    },
  ),
);
//login with gmail
authRouter.post(
  "/loginWithGmail",
  successResponse(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<IUser>> => {
      const data = await authService.googleLogin(req.body);
      return {
        data: data,
        status: data.status === 200 ? 200 : 201,
        message: data.status === 200 ? "login.success" : "signup.success",
      };
    },
  ),
);

//upload  image
authRouter.post(
  "/image",

  multerMiddleware({
    storageFolder: "images",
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
      let path = await cloudService.uploadLargeFile({
        folder: "images",
        file: req.file as Express.Multer.File,
      });
      return {
        data: { file: req.file, path:path },
        status: 200,
        message: "user.image.uploaded",
      };
    },
  ),
);


