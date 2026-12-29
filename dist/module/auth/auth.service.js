"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authService = exports.AuthService = void 0;
const notification_service_1 = require("./../../common/service/notification.service");
const google_auth_library_1 = require("google-auth-library");
const emailEvent_1 = require("./../../common/events/emailEvent");
const database_1 = require("../../database");
const mongoose_1 = require("mongoose");
const common_1 = require("../../common");
const utils_1 = require("../../common/utils");
const common_2 = require("../../common");
const crypto_1 = __importDefault(require("crypto"));
const token_1 = require("../../common/security/token");
const config_service_1 = require("../../config/config.service");
class AuthService {
    client;
    notificationService;
    userRepo;
    cacheService;
    constructor() {
        this.userRepo = database_1.userRepo;
        this.notificationService = notification_service_1.notificationService;
        this.cacheService = common_1.cacheService;
        this.client = new google_auth_library_1.OAuth2Client();
    }
    //send otp
    async sendOtp({ user, subject, maxTrails = 3, blocked = 900, }) {
        const userId = user._id.toString();
        const otp = crypto_1.default.randomInt(100000, 1000000).toString();
        const otpTrails = Number((await this.cacheService.getCache({
            key: this.cacheService.otpTrailsKey({ userId, subject }),
        })) ?? 0);
        const blockTtl = await this.cacheService.ttlCache({
            key: this.cacheService.otpBlockedKey({ userId, subject }),
        });
        if (blockTtl > 0) {
            const minutes = Math.ceil(blockTtl / 60);
            throw new utils_1.UnauthorizedExeption(`OTP blocked, try again after ${minutes} minutes`);
        }
        if (otpTrails >= maxTrails) {
            await this.cacheService.setCache({
                key: this.cacheService.otpBlockedKey({ userId, subject }),
                value: "1",
                ttl: blocked,
            });
            throw new utils_1.TooManyRequests("OTP trails exceeded");
        }
        await this.cacheService.setCache({
            key: this.cacheService.subjectOtpKey({ userId, subject }),
            value: otp,
            ttl: 150,
        });
        const name = `${user.firstName} ${user.lastName}`;
        const templates = {
            [common_1.emailEventEnum.SIGNUP]: {
                title: "Welcome to Sochitech",
                message: `Hi ${name}, your account has been created successfully.`,
                emailSubject: "Welcome to Sochitech",
            },
            [common_1.emailEventEnum.FORGOT_PASSWORD]: {
                title: "Forgot Password",
                message: `Hi ${name}, use this OTP to reset your password.`,
                emailSubject: "Forgot Password",
            },
        };
        const content = templates[subject];
        if (!content)
            throw new utils_1.BadRequestExeption("Subject invalid");
        emailEvent_1.emailEvent.emit(subject, {
            to: user.email,
            title: content.title,
            message: content.message,
            otp,
            expiresIn: "10 minutes",
            subject: content.emailSubject,
        });
        await this.cacheService.incrementCache({
            key: this.cacheService.otpTrailsKey({ userId, subject }),
            incr: 1,
        });
    }
    //register logic
    async register(data) {
        let isExists = await this.userRepo.findOne({
            filter: { email: data.email },
            projection: { email: 1 },
        });
        if (isExists)
            throw new utils_1.ConflictExeption("Email already exists");
        // data.password = await hashPassword({ plainText: data.password });
        // data.phone = encrypt(data.phone);
        let user = await this.userRepo.create({ data });
        let { accessToken, refreshToken } = token_1.tokenService.generateToken({
            sub: user._id,
        });
        await this.sendOtp({ user, subject: common_1.emailEventEnum.SIGNUP });
        return { ...user.toObject(), accessToken, refreshToken };
    }
    //confirm email logic
    async confirmEmail(data) {
        let user = await this.userRepo.findOne({ filter: { email: data.email } });
        if (!user)
            throw new utils_1.NotFoundExeption("User not found");
        let userId = user._id.toString();
        let subject = common_1.emailEventEnum.SIGNUP;
        await this.verifyOtp({ userId, subject, otp: data.otp });
        user.confirmEmail = true;
        await user.save();
        await this.cacheService.deleteCacheByPrefix({
            prefix: this.cacheService.subjectOtpKey({
                userId,
                subject,
            }),
        });
        return user;
    }
    //verify otp
    async verifyOtp({ userId, subject, otp, }) {
        let blockTtl = await this.cacheService.ttlCache({
            key: this.cacheService.otpBlockedKey({ userId, subject }),
        });
        if (blockTtl > 0) {
            const minutes = Math.ceil(blockTtl / 60);
            throw new utils_1.UnauthorizedExeption(`OTP blocked, try again after ${minutes} minutes`);
        }
        let wrongOtp = await this.cacheService.getCache({
            key: this.cacheService.wrongOtpKey({ userId, subject }),
        });
        if (Number(wrongOtp) >= 5) {
            await this.cacheService.setCache({
                key: this.cacheService.otpBlockedKey({ userId, subject }),
                value: "1",
                ttl: 900,
            });
            throw new utils_1.TooManyRequests(`OTP wrong, try again after ${900 / 60} minutes`);
        }
        let cachedOtp = await this.cacheService.getCache({
            key: this.cacheService.subjectOtpKey({
                userId,
                subject,
            }),
        });
        if (!cachedOtp || String(cachedOtp) !== String(otp)) {
            await this.cacheService.incrementCache({
                key: this.cacheService.wrongOtpKey({ userId, subject }),
                incr: 1,
            });
            throw new utils_1.BadRequestExeption("OTP invalid");
        }
    }
    //login logic
    async login({ email, password, fcmToken }) {
        let user = await database_1.userRepo.findOne({
            filter: { email },
            projection: { email: 1, password: 1, confirmEmail: 1 },
            options: { lean: true },
        });
        if (!user)
            throw new utils_1.UnauthorizedExeption("Invalid email or password");
        if (!user.confirmEmail)
            throw new utils_1.ForbiddenExeption("Email not confirmed");
        let matchPassword = await (0, common_2.comparePassword)({
            plainText: password,
            encrypted: user.password ?? "",
        });
        if (!matchPassword)
            throw new utils_1.UnauthorizedExeption("Invalid email or password");
        let userTokens = await this.notificationService.getFcmTokens({
            userId: user._id.toString(),
        });
        if (userTokens.length > 0) {
            await this.notificationService.sendNotifications({
                tokens: userTokens,
                title: "New Login",
                body: "you have new login from a new device",
            });
        }
        if (fcmToken && !userTokens.includes(fcmToken)) {
            await this.notificationService.addFcmToken({
                userId: user._id.toString(),
                fcmToken,
            });
        }
        let { accessToken, refreshToken } = token_1.tokenService.generateToken({
            sub: user._id,
        });
        return { ...user, accessToken, refreshToken };
    }
    //google login
    async googleLogin(data) {
        const ticket = await this.client.verifyIdToken({
            idToken: data.idToken,
            audience: config_service_1.Google_Client_ID,
        });
        const payload = ticket.getPayload();
        if (!payload)
            throw new utils_1.NotFoundExeption();
        let { name, picture, email_verified, email } = payload;
        if (!email_verified)
            throw new utils_1.UnauthorizedExeption("Email not verified");
        let user = await this.userRepo.findOne({ filter: { email: email } });
        let status = 200;
        if (!user) {
            user = await this.userRepo.create({
                data: {
                    email: email,
                    fullName: name,
                    image: picture,
                    provider: common_1.providerEnum.GOOGLE,
                },
            });
            status = 201;
        }
        const tokens = token_1.tokenService.generateToken({ sub: user._id }, {}, user.role);
        return { ...user.toObject(), ...tokens, status };
    }
    //profile logic
    async profile(id) {
        let user = await this.userRepo.findOne({
            filter: { _id: mongoose_1.Types.ObjectId.createFromHexString(id) },
            options: {
                lean: true,
            },
            projection: {
                firstName: 1,
                lastName: 1,
                email: 1,
                phone: 1,
            },
        });
        if (!user) {
            throw new Error("User not found");
        }
        return user;
    }
    //get users logic
    async getUsers(page, limit) {
        let users = await this.userRepo.pagination({
            filter: {},
            page,
            limit,
        });
        return users;
    }
}
exports.AuthService = AuthService;
exports.authService = new AuthService();
