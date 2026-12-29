import * as z from "zod";
import { generalFildes, getMessage, langEnum } from "../../common";
export const sendFriendshipRequestSchema = (lang: langEnum) =>
  z.object({
    body: z.strictObject({
      userId: generalFildes.userId(lang),
    }),
  });
