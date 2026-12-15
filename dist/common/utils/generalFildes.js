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
exports.generalFildes = void 0;
const z = __importStar(require("zod"));
const mongoose_1 = require("mongoose");
const message_1 = require("../message");
exports.generalFildes = {
    password: (lang) => z.string().min(8, (0, message_1.getMessage)(lang, "password.min")),
    userId: (lang) => z
        .string()
        .length(24, "User ID must be 24 characters long")
        .refine((data) => {
        return mongoose_1.Types.ObjectId.isValid(data);
    }, {
        message: (0, message_1.getMessage)(lang, "userId.invalid"),
        path: ["userId"],
    }),
    file: (lang) => z.strictObject({
        fieldname: z.string().min(1, (0, message_1.getMessage)(lang, "file.fieldname.min")),
        originalname: z.string().min(1, (0, message_1.getMessage)(lang, "file.originalname.min")),
        encoding: z.string().min(1, (0, message_1.getMessage)(lang, "file.encoding.min")),
        mimetype: z.string().min(1, (0, message_1.getMessage)(lang, "file.mimetype.min")),
        size: z.number().min(1, (0, message_1.getMessage)(lang, "file.size.min")),
        path: z.string().min(1, (0, message_1.getMessage)(lang, "file.path.min")),
        buffer: z.instanceof(Buffer).optional(),
        destination: z.string().optional(),
        filename: z.string().min(1, (0, message_1.getMessage)(lang, "file.filename.min")).optional(),
    }),
    paginationQuery: () => z.strictObject({
        page: z.coerce.number().int().positive().default(1),
        limit: z.coerce.number().int().positive().max(100).default(10),
    }),
};
