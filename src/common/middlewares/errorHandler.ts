import { Request, Response, NextFunction } from "express";
import { AppExeption } from "../utils";
import { ZodError } from "zod";

export const errorHandler = (
  err: AppExeption,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (err instanceof ZodError) {
    return res.status(400).json({
      message: err.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  const status = err.status || 500;
  res.status(status as number).json({
    message: err.message || "Internal server error",
    ...(process.env.NODE_ENV !== "production" ? { stack: err.stack } : {}),
  });
};
