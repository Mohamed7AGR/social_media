import { UnauthorizedExeption } from "../utils/";
import { Request, Response, NextFunction } from "express";
import { langEnum, roleEnum } from "../enum";
import { getMessage } from "../message";

export const authorizationMiddleware = (acceptedRoles: roleEnum[] = []) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !acceptedRoles.includes(req.user.role)) {
      return next(
        new UnauthorizedExeption(
          getMessage(langEnum.ENGLISH, "unauthorized.to.access.this.resource"),
        ),
      );
    }
    next();
  };
};
