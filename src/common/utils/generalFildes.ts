import * as z from "zod";
import { Types } from "mongoose";
import { langEnum } from "../enum";
import { getMessage } from "../message";

export const generalFildes = {
  password: (lang: langEnum) =>
    z.string().min(8, getMessage(lang, "password.min")),
  userId: (lang: langEnum) =>
    z
      .string()
      .length(
        24,
        "User ID must be 24 characters long",
      )
      .refine(
        (data) => {
          return Types.ObjectId.isValid(data);
        },
        {
          message: getMessage(lang, "userId.invalid"),
          path: ["userId"],
        },
      ),
  file:(lang: langEnum) => z.strictObject({
    fieldname: z.string().min(1, getMessage(lang, "file.fieldname.min")),
    originalname: z.string().min(1, getMessage(lang, "file.originalname.min")),
    encoding: z.string().min(1, getMessage(lang, "file.encoding.min")),
    mimetype: z.string().min(1, getMessage(lang, "file.mimetype.min")),
    size: z.number().min(1, getMessage(lang, "file.size.min")),
    path: z.string().min(1, getMessage(lang, "file.path.min")),
    buffer: z.instanceof(Buffer).optional(),
    destination: z.string().optional(),
    filename: z.string().min(1, getMessage(lang, "file.filename.min")).optional(),
  }),
  paginationQuery: () =>
    z.strictObject({
      page: z.coerce.number().int().positive().default(1),
      limit: z.coerce.number().int().positive().max(100).default(10),
    }),
};
