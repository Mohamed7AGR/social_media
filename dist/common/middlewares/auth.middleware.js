"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = void 0;
const database_1 = require("../../database");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const index_1 = require("../utils/index");
const enum_1 = require("../enum");
const token_1 = require("../security/token");
const mongoose_1 = require("mongoose");
const authMiddleware = ({ tokenType = enum_1.tokenEnum.ACCESS, } = {}) => {
    return async (req, res, next) => {
        try {
            const header = req.headers.authorization;
            if (!header)
                throw new index_1.UnauthorizedExeption("token.not.found");
            const [prefix, token] = header.split(" ");
            if (!token)
                throw new index_1.UnauthorizedExeption("token.invalid");
            switch (prefix) {
                case enum_1.authEnum.BEARER: {
                    const decoded = jsonwebtoken_1.default.decode(token);
                    if (!decoded || typeof decoded === "string") {
                        throw new index_1.UnauthorizedExeption("token.invalid");
                    }
                    const payload = await token_1.tokenService.verifyToken(token, decoded.role, tokenType);
                    const user = await database_1.userRepo.findById({
                        id: mongoose_1.Types.ObjectId.createFromHexString(payload.sub),
                    });
                    if (!user)
                        throw new index_1.UnauthorizedExeption("token.invalid");
                    req.user = user;
                    return next();
                }
                default:
                    throw new index_1.BadRequestExeption("invalid authentication method");
            }
        }
        catch (error) {
            return next(error);
        }
    };
};
exports.authMiddleware = authMiddleware;
// export const optionalAuth = ({ tokenType = tokenEnum.ACCESS } = {}) => {
//   return async (req: Request, res: Response, next: NextFunction) => {
//     try {
//       const header = req.headers.authorization;
//       console.log("AUTH HEADER:", header);
//       if (!header) return next();
//       const [prefix, token] = header.split(" ");
//       if (!token || prefix !== authEnum.BEARER) return next();
//       const decoded = jwt.decode(token);
//       if (decoded?.role === undefined || decoded?.role === null) {
//         return next();
//       }
//       const payload = await verifyToken(token, decoded.role, tokenType, req.t);
//       req.user = await userRepo.findById({ id: payload.sub });
//       return next();
//     } catch (error) {
//       return next(error);
//     }
//   };
// };
