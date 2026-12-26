import multer from "multer";
import fs, { readFileSync, unlinkSync } from "node:fs";
import {
  fileTypeFromBuffer,
  fileTypeFromFile,
  FileTypeResult,
} from "file-type";
import { BadRequestExeption } from "../utils";
import { Request, Response, NextFunction } from "express";
import { getMessage } from "../message";
import { langEnum, storageEnum } from "../enum";

type cb = (error: Error | null, destination: string) => void;
export let fileTypes = {
  image: ["image/jpeg", "image/png", "image/jpg"],
  pdf: ["application/pdf"],
  video: ["video/mp4", "video/mpeg", "video/webm"],
  audio: ["audio/mpeg", "audio/mp3", "audio/wav"],
};

export const multerMiddleware = ({
  storageFolder = "images",
  types = fileTypes.image,
  maxSize = 10,
  storageApproch = storageEnum.MEMROY,
}: {
  storageFolder?: string;
  types?: string[];
  maxSize?: number;
  storageApproch?: storageEnum;
}) => {
  let storage: multer.StorageEngine = multer.diskStorage({
    destination: function (req: Request, file: Express.Multer.File, cb: cb) {
      let folderPath = "./uploads/" + storageFolder;
      if (!fs.existsSync(folderPath)) {
        fs.mkdirSync(folderPath, { recursive: true });
      }
      cb(null, folderPath);
    },
    filename: (req: Request, file: Express.Multer.File, cb: cb) => {
      let ext = file.mimetype.split("/")[1];
      cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}.${ext}`);
    },
  });
  let memoryStorage: multer.StorageEngine = multer.memoryStorage();

  let fileFilter = async (
    req: Request,
    file: Express.Multer.File,
    cb: multer.FileFilterCallback,
  ) => {
    if (!types.includes(file.mimetype)) {
      throw new BadRequestExeption(
        getMessage(langEnum.ENGLISH, "not.allowed.file.type"),
      );
    }
    cb(null, true);
  };

  return multer({
    ...(storageApproch === storageEnum.MEMROY
      ? { storage: memoryStorage }
      : { storage }),
    fileFilter,
    limits: {
      fileSize: 1024 * 1024 * maxSize,
    },
  });
};

export const processFiles = ({
  types = fileTypes.image,
  storageFolder = "images",
  required = true,
}: {
  types?: string[];
  storageFolder?: string;
  required?: boolean;
} = {}) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const files = req.files
        ? Array.isArray(req.files)
          ? req.files
          : Object.values(req.files).flat()
        : req.file
          ? [req.file]
          : [];

      if (!files.length) {
        if (required) {
          return next(
            new BadRequestExeption(
              getMessage(langEnum.ENGLISH, "user.image.required"),
            ),
          );
        }
        return next();
      }
      for (const file of files) {
        const result = await checkFile(file, types);

        if (
          !result ||
          !types.includes(result.mime) ||
          file.mimetype !== result.mime
        ) {
          for (const f of files) {
            if (f.path && fs.existsSync(f.path)) fs.unlinkSync(f.path);
          }
          return new BadRequestExeption(
            getMessage(langEnum.ENGLISH, "not.allowed.file.type"),
          );
        }
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

const checkFile = async (file: Express.Multer.File, types: string[]) => {
  let result: FileTypeResult | undefined;
  if (file.path) {
    file.buffer = readFileSync(file.path);
    unlinkSync(file.path);
  }

  result = await fileTypeFromBuffer(file.buffer);
  if (
    !result ||
    !types.includes(result.mime) ||
    file.mimetype !== result.mime
  ) {
    throw new BadRequestExeption(
      getMessage(langEnum.ENGLISH, "not.allowed.file.type"),
    );
  }

  return result;
};
