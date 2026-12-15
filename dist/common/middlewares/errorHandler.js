"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const zod_1 = require("zod");
const errorHandler = (err, req, res, next) => {
    if (err instanceof zod_1.ZodError) {
        return res.status(400).json({
            message: err.issues.map((issue) => ({
                path: issue.path.join("."),
                message: issue.message,
            })),
        });
    }
    const status = err.status || 500;
    res.status(status).json({
        message: err.message || "Internal server error",
        ...(process.env.NODE_ENV !== "production" ? { stack: err.stack } : {}),
    });
};
exports.errorHandler = errorHandler;
