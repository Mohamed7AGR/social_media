import { RedisClientType } from "redis";
import { createClient } from "redis";
import { REDIS_URL } from "../../config/config.service";
import { emailEventEnum } from "../enum";
export class CacheService {
  private client: RedisClientType ;
  constructor() {
    this.client = createClient({
      url: REDIS_URL,
    });
    this.connect();
  }
  connect = async () => {
    try {
      await this.client.connect();
      console.log("Connected to Redis");
    } catch (error) {
      throw new Error("Failed to connect to Redis");
    }
  };
  setCache = async ({
    key,
    value,
    ttl,
  }: {
    key: string;
    value: string | object;
    ttl?: number;
  }) => {
    if (typeof value !== "string") {
      value = JSON.stringify(value);
    }
    return await this.client.set(key, value, { ...(ttl ? { EX: ttl } : {}) });
  };

  getCache = async ({ key }: { key: string }): Promise<string | null> => {
    let result: string | null = await this.client.get(key);
    if (typeof result == "string") {
      return JSON.parse(result);
    } else {
      return result;
    }
  };

  ttlCache = async ({ key }: { key: string }): Promise<number> => {
    return await this.client.ttl(key);
  };

  incrementCache = async ({
    key,
    incr = 1,
  }: {
    key: string;
    incr: number;
  }): Promise<number> => {
    return await this.client.incrBy(key, incr);
  };

  expireCache = async ({
    key,
    ttl,
  }: {
    key: string;
    ttl: number;
  }): Promise<number> => {
    return await this.client.expire(key, ttl);
  };

  existsCache = async ({ key }: { key: string }): Promise<number> => {
    return await this.client.exists(key);
  };

  keysCache = async ({ prefix }: { prefix: string }): Promise<string[]> => {
    return await this.client.keys(`${prefix}*`);
  };
  deleteCache = async ({ keys }: { keys: string[] }): Promise<number> => {
    return await this.client.del(keys);
  };
  deleteCacheByPrefix = async ({
    prefix,
  }: {
    prefix: string;
  }): Promise<number> => {
    return await this.client.del(await this.keysCache({ prefix }));
  };
  userKeyBase = ({ userId }: { userId: string }) => {
    return `user::${userId}`;
  };
  userRevokeKey = ({ userId, jti }: { userId: string, jti: string }) => {
    return `${this.userKeyBase({ userId })}::revoke::${jti}`;
  };
  otpKey = ({ userId }: { userId: string }) => {
    return `${this.userKeyBase({ userId })}::otp`;
  };
  subjectOtpKey = ({ userId,subject }: { userId: string, subject: emailEventEnum }) => {
    return `${this.otpKey({ userId })}::${subject}`;
  };
  otpTrailsKey = ({ userId,subject }: { userId: string, subject: emailEventEnum }) => {
    return `${this.subjectOtpKey({userId,subject})}::trails`;
  };
  wrongOtpKey = ({ userId,subject }: { userId: string, subject: emailEventEnum }) => {
    return `${this.otpTrailsKey({userId,subject})}::wrong`;
  };
  
  otpBlockedKey = ({ userId,subject }: { userId: string, subject: emailEventEnum }) => {
    return `${this.subjectOtpKey({userId,subject})}::blocked`;
  };

  sAdd=async ({ key, value }: { key: string, value: string }): Promise<number> => {
    return await this.client.sAdd(key, value);
  }
  sRem=async ({ key, value }: { key: string, value: string }): Promise<number> => {
    return await this.client.sRem(key, value);
  }

  sMem=async ({ key }: { key: string }): Promise<string[]> => {
    return await this.client.sMembers(key);
  }

  sCard=async ({ key }: { key: string }): Promise<number> => {
    return await this.client.sCard(key);
  }
  
}

export const cacheService = new CacheService();
