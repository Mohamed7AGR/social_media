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
exports.userModel = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const common_1 = require("../../common");
const common_2 = require("../../common");
let userSchema = new mongoose_1.Schema({
    firstName: {
        type: String,
        required: true,
        minlength: [3, "FirstName must be at least 3 characters long"],
        maxlength: [50, "FirstName must be at most 50 characters long"],
    },
    lastName: {
        type: String,
        required: true,
        minlength: [3, "LastName must be at least 3 characters long"],
        maxlength: [50, "LastName must be at most 50 characters long"],
    },
    email: {
        type: String,
        required: true,
        unique: true,
        isEmail: true,
        message: "Invalid email address",
    },
    gender: {
        type: Number,
        enum: {
            values: [common_1.genderEnum.MALE, common_1.genderEnum.FEMALE],
            message: "Invalid gender",
        },
        default: common_1.genderEnum.MALE,
    },
    password: {
        type: String,
        required: function () {
            return this.provider === common_1.providerEnum.SYSTEM;
        },
    },
    image: {
        type: String,
        require: false,
        optional: true,
    },
    phone: {
        type: String,
    },
    role: {
        type: Number,
        enum: {
            values: [common_1.roleEnum.ADMIN, common_1.roleEnum.USER],
            message: "Invalid role",
        },
        default: common_1.roleEnum.USER,
    },
    provider: {
        type: Number,
        enum: [common_1.providerEnum.SYSTEM, common_1.providerEnum.GOOGLE],
        default: common_1.providerEnum.SYSTEM,
    },
    changenCredentailAt: {
        type: Date,
        default: null,
    },
    confirmEmail: {
        type: Boolean,
        default: false,
    },
    deletedAt: {
        type: Date,
        default: null,
    },
}, {
    timestamps: true,
    strictQuery: true,
    strict: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});
userSchema
    .virtual("fullName")
    .set(function (value) {
    let [firstName, lastName] = value.split(" ");
    this.firstName = firstName;
    this.lastName = lastName;
})
    .get(function () {
    return `${this.firstName} ${this.lastName}`;
});
userSchema.pre("save", async function () {
    this.isModified("password");
    if (this.isModified("password")) {
        this.password = await (0, common_2.hashPassword)({ plainText: this.password });
    }
    if (this.isModified("phone")) {
        this.phone = (0, common_2.encrypt)(this.phone);
    }
});
userSchema.pre("deleteOne", async function () {
    let query = this.getQuery();
    this.setQuery({
        ...query,
        deletedAt: { $exists: true },
    });
    throw new common_1.InternalExeption();
});
userSchema.pre("updateOne", async function () {
    let query = this.getQuery();
    let update = this.getUpdate();
    if (!update)
        throw new common_1.InternalExeption();
    if (update["unset"] && update["unset"]?.deletedAt) {
        this.setOptions({ ...query, deletedAt: { $exists: true } });
    }
    else {
        this.setOptions({ ...query, deletedAt: { $exists: false } });
    }
});
userSchema.pre(["findOneAndUpdate", "findOne", "findOneAndDelete"], async function () {
    let query = this.getQuery();
    if (query.paranoid !== false) {
        this.setQuery({
            ...query,
            $or: [{ deletedAt: { $exists: false } }, { deletedAt: null }],
        });
    }
});
exports.userModel = mongoose_1.default.model("user", userSchema);
