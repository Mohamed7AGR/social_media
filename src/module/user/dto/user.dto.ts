import { z } from "zod";
import { sendFriendshipRequestSchema } from "../user.validation";

export type SendFriendshipRequestDto = z.infer<ReturnType<typeof sendFriendshipRequestSchema>>["body"];
