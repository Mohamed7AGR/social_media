import { userRepo } from "../../database";
import jwt from "jsonwebtoken";

import { comparePassword } from "../security/index";
import {
  UnauthorizedExeption,
  BadRequestExeption,
  NotFoundExeption,
} from "../utils/index";
import { authEnum, roleEnum, tokenEnum } from "../enum";
import { Request, Response, NextFunction } from "express";
import { tokenService } from "../security/token";
import { Types } from "mongoose";

export const authMiddleware = ({
  tokenType = tokenEnum.ACCESS,
} = {}) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const header = req.headers.authorization;
      if (!header) throw new UnauthorizedExeption("token.not.found");

      const [prefix, token] = header.split(" ");
      if (!token) throw new UnauthorizedExeption("token.invalid");

      switch (prefix) {
        case authEnum.BEARER: {
          const decoded = jwt.decode(token);
          if (!decoded || typeof decoded === "string") {
            throw new UnauthorizedExeption("token.invalid");
          }

          const payload = await tokenService.verifyToken(
            token,
            decoded.role as roleEnum,
            tokenType,
          );

          const user = await userRepo.findById({
            id: Types.ObjectId.createFromHexString(payload.sub as string),
          });
          if (!user) throw new UnauthorizedExeption("token.invalid");

          req.user = user;
          return next();
        }
        default:
          throw new BadRequestExeption("invalid authentication method");
      }
    } catch (error) {
      return next(error);
    }
  };
};

// export const optionalAuth = ({ tokenType = tokenEnum.ACCESS } = {}) => {
//   return async (req: Request, res: Response, next: NextFunction) => {
//     try {
//       const header = req.headers.authorization;
//       console.log("AUTH HEADER:", header);

//       if (!header) return next();

//       const [prefix, token] = header.split(" ");

//       if (!token || prefix !== authEnum.BEARER) return next();

//       const decoded = jwt.decode(token);

//       if (decoded?.role === undefined || decoded?.role === null) {
//         return next();
//       }

//       const payload = await verifyToken(token, decoded.role, tokenType, req.t);
//       req.user = await userRepo.findById({ id: payload.sub });

//       return next();
//     } catch (error) {
//       return next(error);
//     }
//   };
// };