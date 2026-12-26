"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userRouter = exports.authRouter = void 0;
var auth_controller_1 = require("./auth/auth.controller");
Object.defineProperty(exports, "authRouter", { enumerable: true, get: function () { return auth_controller_1.authRouter; } });
var user_controller_1 = require("./user/user.controller");
Object.defineProperty(exports, "userRouter", { enumerable: true, get: function () { return user_controller_1.userRouter; } });
