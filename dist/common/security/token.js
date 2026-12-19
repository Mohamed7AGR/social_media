"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.tokenService = exports.TokenService = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const mongoose_1 = require("mongoose");
const enum_1 = require("../enum");
const config_service_1 = require("../../config/config.service");
const database_1 = require("../../database");
const utils_1 = require("../utils");
const service_1 = require("../service");
const message_1 = require("../message");
class TokenService {
    cacheService;
    constructor() {
        this.cacheService = service_1.cacheService;
    }
    getSecret = (role, tokenType) => {
        const secrets = this.getRoleSecret(role);
        return tokenType === enum_1.tokenEnum.REFRESH ? secrets.refresh : secrets.access;
    };
    getRoleSecret = (role) => {
        let secret;
        switch (role) {
            case enum_1.roleEnum.ADMIN:
                secret = {
                    access: config_service_1.JWT_ADMIN_ACCESS_SECRET,
                    refresh: config_service_1.JWT_ADMIN_REFRESH_SECRET,
                };
                break;
            case enum_1.roleEnum.USER:
                secret = {
                    access: config_service_1.JWT_USER_ACCESS_SECRET,
                    refresh: config_service_1.JWT_USER_REFRESH_SECRET,
                };
                break;
            default:
                throw new Error("Invalid role");
        }
        return secret;
    };
    generateToken = (payload, options = {}, role = enum_1.roleEnum.USER) => {
        const jti = crypto.randomUUID();
        const secret = this.getRoleSecret(role);
        const tokenPayload = { ...payload, role, jti };
        const accessToken = jsonwebtoken_1.default.sign(tokenPayload, secret.access, {
            expiresIn: config_service_1.JWT_EXPIRES_IN,
            ...options,
        });
        const refreshToken = jsonwebtoken_1.default.sign(tokenPayload, secret.refresh, {
            expiresIn: config_service_1.JWT_REFRESH_EXPIRES_IN,
            ...options,
        });
        return { accessToken, refreshToken, jti };
    };
    verifyToken = async (token, role = enum_1.roleEnum.USER, tokenType = enum_1.tokenEnum.ACCESS) => {
        let secret = this.getSecret(role, tokenType);
        const payload = jsonwebtoken_1.default.verify(token, secret);
        const { sub, jti, iat } = payload;
        if (!sub || !jti || iat == null) {
            throw new utils_1.UnauthorizedExeption((0, message_1.getMessage)(enum_1.langEnum.ENGLISH, "token.invalid"));
        }
        const isRevoked = await service_1.cacheService.getCache({
            key: service_1.cacheService.userRevokeKey({ userId: sub, jti }),
        });
        if (isRevoked) {
            throw new utils_1.UnauthorizedExeption((0, message_1.getMessage)(enum_1.langEnum.ENGLISH, "token.revoked"));
        }
        const user = await database_1.userRepo.findById({
            id: mongoose_1.Types.ObjectId.createFromHexString(sub),
            projection: { changenCredentailAt: 1 },
        });
        const changedAt = user?.changenCredentailAt
            ? Math.ceil(new Date(user.changenCredentailAt).getTime() / 1000)
            : 0;
        if (changedAt > iat) {
            throw new utils_1.UnauthorizedExeption((0, message_1.getMessage)(enum_1.langEnum.ENGLISH, "user.credentail.expired"));
        }
        return payload;
    };
}
exports.TokenService = TokenService;
exports.tokenService = new TokenService();
