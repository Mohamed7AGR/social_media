"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.decrypt = exports.encrypt = void 0;
const node_crypto_1 = __importDefault(require("node:crypto"));
const config_service_1 = require("../../config/config.service");
const utils_1 = require("../utils");
const algorithm = config_service_1.ENCRYPTION_ALGORITHM;
const key = Buffer.from(config_service_1.ENCRYPTION_KEY, "hex");
const encrypt = (plainText) => {
    const iv = node_crypto_1.default.randomBytes(config_service_1.ENCRYPTION_IV);
    let cipher = node_crypto_1.default.createCipheriv(algorithm, key, iv);
    let result = cipher.update(plainText, "utf8", "hex");
    result += cipher.final("hex");
    return `${iv.toString("hex")}::${result}`;
};
exports.encrypt = encrypt;
const decrypt = (cypherText) => {
    let [hexIv, encrypted] = cypherText.split("::");
    if (!hexIv || !encrypted) {
        throw new utils_1.InternalExeption("Invalid cipher text");
    }
    const iv = Buffer.from(hexIv, "hex");
    const decipher = node_crypto_1.default.createDecipheriv(algorithm, key, iv);
    let result = decipher.update(encrypted, "hex", "utf8");
    result += decipher.final("utf8");
    return result;
};
exports.decrypt = decrypt;
