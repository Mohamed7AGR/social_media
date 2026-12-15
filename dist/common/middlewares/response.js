"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.successResponse = void 0;
const enum_1 = require("../enum");
const message_1 = require("../message");
const successResponse = (handler) => {
    return async (req, res, next) => {
        const header = req.headers["accept-language"];
        const lang = header === enum_1.langEnum.ARABIC ? enum_1.langEnum.ARABIC : enum_1.langEnum.ENGLISH;
        let { data, status, message } = await handler(req, res, next);
        if (res.headersSent)
            return;
        return res
            .status(status || 200)
            .json({
            message: (0, message_1.getMessage)(lang, message) || "Success",
            data: data ?? {},
        });
    };
};
exports.successResponse = successResponse;
