import * as z from "zod";
import { genderEnum, roleEnum, generalFildes, langEnum } from "../../common/";
import { getMessage } from "../../common/message";

export const loginSchema = (lang: langEnum) => {
  return z.object({
    body: z.strictObject({
      email: z.email({
        pattern:
          /^(?!\.)(?!.*\.\.)([a-z0-9_'+\-\.]*)[a-z0-9_+\-]@([a-z0-9][a-z0-9\-]*\.)+[a-z]{2,}$/i,
        message: getMessage(lang, "email.invalid"),
      }),
      password: generalFildes.password(lang),
      fcmToken: z.string().optional(),
    }),
  });
};

export const signupSchema = (lang: langEnum) =>
  z
    .object({
      body: loginSchema(lang).shape.body.extend({
        fullName: z
          .string()
          .min(5, getMessage(lang, "fullName.min"))
          .includes(" ", getMessage(lang, "fullName.space")),
        phone: z
          .string()
          .regex(/^01[0125]\d{8}$/, getMessage(lang, "phone.invalid")),
        confirmPassword: z.string(),
        gender: z.enum(genderEnum, getMessage(lang, "gender.invalid")),
        role: z.enum(roleEnum, getMessage(lang, "role.invalid")),
      }),
    })
    .refine((data) => data.body.password === data.body.confirmPassword, {
      path: ["body", "confirmPassword"],
      message: getMessage(lang, "confirmPassword.invalid"),
    });

export const confirmEmailSchema = (lang: langEnum) =>
  z.object({
    body: z.strictObject({
      email: z.email({
        pattern:
          /^(?!\.)(?!.*\.\.)([a-z0-9_'+\-\.]*)[a-z0-9_+\-]@([a-z0-9][a-z0-9\-]*\.)+[a-z]{2,}$/i,
        message: getMessage(lang, "email.invalid"),
      }),
      otp: z.string().min(6, getMessage(lang, "confirm.email.otp.min")).max(6, getMessage(lang, "confirm.email.otp.max")),
    }),
  });

  
