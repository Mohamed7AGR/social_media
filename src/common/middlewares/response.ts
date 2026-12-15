import { NextFunction, Request, Response } from "express";
import { langEnum } from "../enum";
import { getMessage } from "../message";
import { IResponse } from "../interface";
export const successResponse = (handler: Function) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const header = req.headers["accept-language"];
    const lang =
      header === langEnum.ARABIC ? langEnum.ARABIC : langEnum.ENGLISH;
    let data: IResponse<any> = await handler(req, res, next);
    if (res.headersSent) return;
    return res.status(data.status || 200).json({
      message: getMessage(lang, data.message || "Success") || "Success",
      data: data.data ?? {},
    });
  };
};
