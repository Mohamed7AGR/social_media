import jwt from "jsonwebtoken";
import { Types } from "mongoose";
import { langEnum, roleEnum, tokenEnum } from "../enum";
import {
  JWT_ADMIN_ACCESS_SECRET,
  JWT_ADMIN_REFRESH_SECRET,
  JWT_EXPIRES_IN,
  JWT_REFRESH_EXPIRES_IN,
  JWT_USER_ACCESS_SECRET,
  JWT_USER_REFRESH_SECRET,
} from "../../config/config.service";
import { userRepo } from "../../database";
import { UnauthorizedExeption } from "../utils";
import { CacheService, cacheService } from "../service";
import { getMessage } from "../message";

export class TokenService {
  cacheService: CacheService;
  constructor() {
    this.cacheService = cacheService;
  }

  getSecret = (role: roleEnum, tokenType: tokenEnum) => {
    const secrets = this.getRoleSecret(role);
    return tokenType === tokenEnum.REFRESH ? secrets.refresh : secrets.access;
  };

  getRoleSecret = (role: roleEnum) => {
    let secret;
    switch (role) {
      case roleEnum.ADMIN:
        secret = {
          access: JWT_ADMIN_ACCESS_SECRET,
          refresh: JWT_ADMIN_REFRESH_SECRET,
        };
        break;
      case roleEnum.USER:
        secret = {
          access: JWT_USER_ACCESS_SECRET,
          refresh: JWT_USER_REFRESH_SECRET,
        };
        break;
      default:
        throw new Error("Invalid role");
    }
    return secret;
  };

  generateToken = (payload: any, options = {}, role = roleEnum.USER) => {
    const jti = crypto.randomUUID();
    const secret = this.getRoleSecret(role);

    const tokenPayload = { ...payload, role, jti };

    const accessToken = jwt.sign(tokenPayload, secret.access as string, {
      expiresIn: JWT_EXPIRES_IN as Exclude<
        jwt.SignOptions["expiresIn"],
        undefined
      >,
      ...options,
    });

    const refreshToken = jwt.sign(tokenPayload, secret.refresh as string, {
      expiresIn: JWT_REFRESH_EXPIRES_IN as Exclude<
        jwt.SignOptions["expiresIn"],
        undefined
      >,
      ...options,
    });
    return { accessToken, refreshToken, jti };
  };

  verifyToken = async (
    token: string,
    role = roleEnum.USER,
    tokenType = tokenEnum.ACCESS,
  ) => {
    let secret = this.getSecret(role, tokenType);
    const payload = jwt.verify(token, secret) as jwt.JwtPayload & {
      jti?: string;
    };
    const { sub, jti, iat } = payload;
    if (!sub || !jti || iat == null) {
      throw new UnauthorizedExeption(
        getMessage(langEnum.ENGLISH, "token.invalid"),
      );
    }
    const isRevoked = await cacheService.getCache({
      key: cacheService.userRevokeKey({ userId: sub, jti }),
    });
    if (isRevoked) {
      throw new UnauthorizedExeption(
        getMessage(langEnum.ENGLISH, "token.revoked"),
      );
    }
    const user = await userRepo.findById({
      id: Types.ObjectId.createFromHexString(sub),
      projection: { changenCredentailAt: 1 },
    });
    const changedAt = user?.changenCredentailAt
      ? Math.ceil(new Date(user.changenCredentailAt).getTime() / 1000)
      : 0;
    if (changedAt > iat) {
      throw new UnauthorizedExeption(
        getMessage(langEnum.ENGLISH, "user.credentail.expired"),
      );
    }
    return payload;
  };
}
export const tokenService = new TokenService();
