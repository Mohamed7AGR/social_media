import { langEnum } from "../enum";
import {  ZodType } from "zod";
import { Request, Response, NextFunction } from "express";

type ValidationSchema = (lang: langEnum) => ZodType;
export const validation = (schema: ValidationSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const header = req.headers["accept-language"];
    const lang =
      header === langEnum.ARABIC ? langEnum.ARABIC : langEnum.ENGLISH;

    const { success, error, data } = schema(lang).safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
      headers: req.headers,
    });
    if (!success) return next(error);
    req.validate = data;
    next();
  };
};
