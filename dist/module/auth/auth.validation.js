"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.confirmEmailSchema = exports.signupSchema = exports.loginSchema = void 0;
const z = __importStar(require("zod"));
const common_1 = require("../../common/");
const message_1 = require("../../common/message");
const loginSchema = (lang) => {
    return z.object({
        body: z.strictObject({
            email: z.email({
                pattern: /^(?!\.)(?!.*\.\.)([a-z0-9_'+\-\.]*)[a-z0-9_+\-]@([a-z0-9][a-z0-9\-]*\.)+[a-z]{2,}$/i,
                message: (0, message_1.getMessage)(lang, "email.invalid"),
            }),
            password: common_1.generalFildes.password(lang),
            fcmToken: z.string().optional(),
        }),
    });
};
exports.loginSchema = loginSchema;
const signupSchema = (lang) => z
    .object({
    body: (0, exports.loginSchema)(lang).shape.body.extend({
        fullName: z
            .string()
            .min(5, (0, message_1.getMessage)(lang, "fullName.min"))
            .includes(" ", (0, message_1.getMessage)(lang, "fullName.space")),
        phone: z
            .string()
            .regex(/^01[0125]\d{8}$/, (0, message_1.getMessage)(lang, "phone.invalid")),
        confirmPassword: z.string(),
        gender: z.enum(common_1.genderEnum, (0, message_1.getMessage)(lang, "gender.invalid")),
        role: z.enum(common_1.roleEnum, (0, message_1.getMessage)(lang, "role.invalid")),
    }),
})
    .refine((data) => data.body.password === data.body.confirmPassword, {
    path: ["body", "confirmPassword"],
    message: (0, message_1.getMessage)(lang, "confirmPassword.invalid"),
});
exports.signupSchema = signupSchema;
const confirmEmailSchema = (lang) => z.object({
    body: z.strictObject({
        email: z.email({
            pattern: /^(?!\.)(?!.*\.\.)([a-z0-9_'+\-\.]*)[a-z0-9_+\-]@([a-z0-9][a-z0-9\-]*\.)+[a-z]{2,}$/i,
            message: (0, message_1.getMessage)(lang, "email.invalid"),
        }),
        otp: z.string().min(6, (0, message_1.getMessage)(lang, "confirm.email.otp.min")).max(6, (0, message_1.getMessage)(lang, "confirm.email.otp.max")),
    }),
});
exports.confirmEmailSchema = confirmEmailSchema;
