import { z } from "zod";
import { loginSchema } from "../auth.validation";

export type LoginDto = z.infer<ReturnType<typeof loginSchema>>["body"];
