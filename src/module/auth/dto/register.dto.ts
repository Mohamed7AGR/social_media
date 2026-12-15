import { z } from "zod";
import { signupSchema } from "../auth.validation";

export type RegisterDto = z.infer<ReturnType<typeof signupSchema>>["body"];
