"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRouter = void 0;
const express_1 = require("express");
const auth_service_1 = require("./auth.service");
const common_1 = require("../../common");
const auth_validation_1 = require("./auth.validation");
exports.authRouter = (0, express_1.Router)();
exports.authRouter.post("/register", (0, common_1.validation)((lang) => (0, auth_validation_1.signupSchema)(lang)), (0, common_1.successResponse)(async (req, res, next) => {
    const data = await auth_service_1.authService.register(req.validate.body);
    return { data: data, status: 201, message: "signup.success" };
}));
