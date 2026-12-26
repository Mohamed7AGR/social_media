"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRouter = void 0;
const express_1 = require("express");
const auth_service_1 = require("./auth.service");
const common_1 = require("../../common");
const enum_1 = require("../../common/enum");
const auth_validation_1 = require("./auth.validation");
const multer_1 = require("../../common/middlewares/multer");
exports.authRouter = (0, express_1.Router)();
exports.authRouter.post("/register", (0, common_1.validation)((lang) => (0, auth_validation_1.signupSchema)(lang)), (0, common_1.successResponse)(async (req, res, next) => {
    const data = await auth_service_1.authService.register(req.validate.body);
    return { data: data, status: 201, message: "signup.success" };
}));
exports.authRouter.get("/profile/:id", (0, common_1.successResponse)(async (req, res, next) => {
    const data = await auth_service_1.authService.profile(req.params.id);
    return { data: data, status: 200, message: "profile.success" };
}));
exports.authRouter.get("/users", (0, common_1.successResponse)(async (req, res, next) => {
    const data = await auth_service_1.authService.getUsers(req.query.page, req.query.limit);
    return { data: data, status: 200, message: "users.success" };
}));
exports.authRouter.post("/confirm-email", (0, common_1.validation)((lang) => (0, auth_validation_1.confirmEmailSchema)(lang)), (0, common_1.successResponse)(async (req, res, next) => {
    const data = await auth_service_1.authService.confirmEmail({
        email: req.validate.body.email,
        otp: req.validate.body.otp,
    });
    return { data: data, status: 200, message: "confirm-email.success" };
}));
exports.authRouter.post("/login", (0, common_1.validation)((lang) => (0, auth_validation_1.loginSchema)(lang)), (0, common_1.successResponse)(async (req, res, next) => {
    const data = await auth_service_1.authService.login(req.validate.body);
    return { data: data, status: 200, message: "login.success" };
}));
//login with gmail
exports.authRouter.post("/loginWithGmail", (0, common_1.successResponse)(async (req, res, next) => {
    const data = await auth_service_1.authService.googleLogin(req.body);
    return {
        data: data,
        status: data.status === 200 ? 200 : 201,
        message: data.status === 200 ? "login.success" : "signup.success",
    };
}));
//upload  image
exports.authRouter.post("/image", (0, multer_1.multerMiddleware)({
    storageFolder: "images",
    types: multer_1.fileTypes.image,
    storageApproch: enum_1.storageEnum.MEMROY,
}).single("image"), (0, multer_1.processFiles)({ types: multer_1.fileTypes.image }), (0, common_1.successResponse)(async (req, res, next) => {
    let path = await common_1.cloudService.uploadLargeFile({
        folder: "images",
        file: req.file,
    });
    return {
        data: { file: req.file, path: path },
        status: 200,
        message: "user.image.uploaded",
    };
}));
