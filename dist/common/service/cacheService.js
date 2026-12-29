"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cacheService = exports.CacheService = void 0;
const redis_1 = require("redis");
const config_service_1 = require("../../config/config.service");
class CacheService {
    client;
    constructor() {
        this.client = (0, redis_1.createClient)({
            url: config_service_1.REDIS_URL,
        });
        this.connect();
    }
    connect = async () => {
        try {
            await this.client.connect();
            console.log("Connected to Redis");
        }
        catch (error) {
            throw new Error("Failed to connect to Redis");
        }
    };
    setCache = async ({ key, value, ttl, }) => {
        if (typeof value !== "string") {
            value = JSON.stringify(value);
        }
        return await this.client.set(key, value, { ...(ttl ? { EX: ttl } : {}) });
    };
    getCache = async ({ key }) => {
        let result = await this.client.get(key);
        if (typeof result == "string") {
            return JSON.parse(result);
        }
        else {
            return result;
        }
    };
    ttlCache = async ({ key }) => {
        return await this.client.ttl(key);
    };
    incrementCache = async ({ key, incr = 1, }) => {
        return await this.client.incrBy(key, incr);
    };
    expireCache = async ({ key, ttl, }) => {
        return await this.client.expire(key, ttl);
    };
    existsCache = async ({ key }) => {
        return await this.client.exists(key);
    };
    keysCache = async ({ prefix }) => {
        return await this.client.keys(`${prefix}*`);
    };
    deleteCache = async ({ keys }) => {
        return await this.client.del(keys);
    };
    deleteCacheByPrefix = async ({ prefix, }) => {
        return await this.client.del(await this.keysCache({ prefix }));
    };
    userKeyBase = ({ userId }) => {
        return `user::${userId}`;
    };
    userRevokeKey = ({ userId, jti }) => {
        return `${this.userKeyBase({ userId })}::revoke::${jti}`;
    };
    otpKey = ({ userId }) => {
        return `${this.userKeyBase({ userId })}::otp`;
    };
    subjectOtpKey = ({ userId, subject }) => {
        return `${this.otpKey({ userId })}::${subject}`;
    };
    otpTrailsKey = ({ userId, subject }) => {
        return `${this.subjectOtpKey({ userId, subject })}::trails`;
    };
    wrongOtpKey = ({ userId, subject }) => {
        return `${this.otpTrailsKey({ userId, subject })}::wrong`;
    };
    otpBlockedKey = ({ userId, subject }) => {
        return `${this.subjectOtpKey({ userId, subject })}::blocked`;
    };
    sAdd = async ({ key, value }) => {
        return await this.client.sAdd(key, value);
    };
    sRem = async ({ key, value }) => {
        return await this.client.sRem(key, value);
    };
    sMem = async ({ key }) => {
        return await this.client.sMembers(key);
    };
    sCard = async ({ key }) => {
        return await this.client.sCard(key);
    };
}
exports.CacheService = CacheService;
exports.cacheService = new CacheService();
