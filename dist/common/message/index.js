"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMessage = void 0;
const ar_1 = require("./ar");
const en_1 = require("./en");
const enum_1 = require("../enum");
const messages = {
    [enum_1.langEnum.ARABIC]: ar_1.arMessage,
    [enum_1.langEnum.ENGLISH]: en_1.enMessage,
};
const getMessage = (lang, key, params = {}) => {
    const dict = messages[lang] || messages[enum_1.langEnum.ENGLISH];
    let text = dict?.[key] || messages[enum_1.langEnum.ENGLISH]?.[key] || key;
    Object.entries(params).forEach(([k, v]) => {
        text = text.replaceAll(`{{${k}}}`, String(v));
    });
    return text;
};
exports.getMessage = getMessage;
