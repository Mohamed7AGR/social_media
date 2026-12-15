"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.comparePassword = exports.hashPassword = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const config_service_1 = require("../../config/config.service");
const hashPassword = async ({ plainText }) => {
    return await bcrypt_1.default.hash(plainText, config_service_1.SALT_ROUNDS);
};
exports.hashPassword = hashPassword;
const comparePassword = async ({ plainText, encrypted }) => {
    return await bcrypt_1.default.compare(plainText, encrypted);
};
exports.comparePassword = comparePassword;
