import { NextFunction, Request, Response, Router } from "express";
import { authService } from "./auth.service";
import { IResponse, IUser, successResponse, validation } from "../../common";
import { langEnum } from "../../common/enum";
import { signupSchema } from "./auth.validation";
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
