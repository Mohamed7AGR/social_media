"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.client = void 0;
const redis_1 = require("redis");
const config_service_1 = require("../config/config.service");
exports.client = (0, redis_1.createClient)({
    url: config_service_1.REDIS_URL
});
exports.client.on("error", (err) => console.error("Redis error:", err.message));
