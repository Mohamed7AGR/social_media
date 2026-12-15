"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validation = void 0;
const enum_1 = require("../enum");
const validation = (schema) => {
    return (req, res, next) => {
        const header = req.headers["accept-language"];
        const lang = header === enum_1.langEnum.ARABIC ? enum_1.langEnum.ARABIC : enum_1.langEnum.ENGLISH;
        const { success, error, data } = schema(lang).safeParse({
            body: req.body,
            params: req.params,
            query: req.query,
            headers: req.headers,
        });
        if (!success)
            return next(error);
        req.validate = data;
        next();
    };
};
exports.validation = validation;
