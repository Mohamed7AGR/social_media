import { HydratedUser } from "../../database";

declare module "express-serve-static-core" {
  interface Request {
    validate: any;
    user: HydratedUser;
  }
}