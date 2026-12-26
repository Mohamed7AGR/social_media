"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorizationMiddleware = void 0;
const utils_1 = require("../utils/");
const enum_1 = require("../enum");
const message_1 = require("../message");
const authorizationMiddleware = (acceptedRoles = []) => {
    return (req, res, next) => {
        if (!req.user || !acceptedRoles.includes(req.user.role)) {
            return next(new utils_1.UnauthorizedExeption((0, message_1.getMessage)(enum_1.langEnum.ENGLISH, "unauthorized.to.access.this.resource")));
        }
        next();
    };
};
exports.authorizationMiddleware = authorizationMiddleware;
