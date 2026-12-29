import { notificationService } from "./../../common/service/notification.service";
import { OAuth2Client, TokenPayload } from "google-auth-library";
import { emailEvent } from "./../../common/events/emailEvent";
import { RegisterDto } from "./dto/register.dto";
import { HydratedUser, UserRepo, userRepo } from "../../database";
import { Types } from "mongoose";
import {
  IUser,
  CacheService,
  cacheService,
  emailEventEnum,
  providerEnum,
} from "../../common";
import {
  ConflictExeption,
  UnauthorizedExeption,
  TooManyRequests,
  BadRequestExeption,
  NotFoundExeption,
  ForbiddenExeption,
} from "../../common/utils";
import { comparePassword, encrypt, hashPassword } from "../../common";

import crypto from "crypto";
import { ConfirmEmailDto } from "./dto/confirmEmail.dto";
import { tokenService } from "../../common/security/token";
import { LoginDto } from "./dto/login.dto";
import { Google_Client_ID } from "../../config/config.service";
import { NotificationService } from "../../common";

export class AuthService {
  private readonly client: OAuth2Client;
  private notificationService: NotificationService;
  userRepo: UserRepo;
  cacheService: CacheService;
  constructor() {
    this.userRepo = userRepo;
    this.notificationService = notificationService;
    this.cacheService = cacheService;
    this.client = new OAuth2Client();
  }

  //send otp
  async sendOtp({
    user,
    subject,
    maxTrails = 3,
    blocked = 900,
  }: {
    user: IUser & { _id: Types.ObjectId };
    subject: emailEventEnum;
    maxTrails?: number;
    blocked?: number;
  }): Promise<void> {
    const userId = user._id.toString();
    const otp = crypto.randomInt(100000, 1000000).toString();

    const otpTrails = Number(
      (await this.cacheService.getCache({
        key: this.cacheService.otpTrailsKey({ userId, subject }),
      })) ?? 0,
    );
    const blockTtl = await this.cacheService.ttlCache({
      key: this.cacheService.otpBlockedKey({ userId, subject }),
    });

    if (blockTtl > 0) {
      const minutes = Math.ceil(blockTtl / 60);
      throw new UnauthorizedExeption(
        `OTP blocked, try again after ${minutes} minutes`,
      );
    }

    if (otpTrails >= maxTrails) {
      await this.cacheService.setCache({
        key: this.cacheService.otpBlockedKey({ userId, subject }),
        value: "1",
        ttl: blocked,
      });
      throw new TooManyRequests("OTP trails exceeded");
    }

    await this.cacheService.setCache({
      key: this.cacheService.subjectOtpKey({ userId, subject }),
      value: otp,
      ttl: 150,
    });

    const name = `${user.firstName} ${user.lastName}`;
    const templates = {
      [emailEventEnum.SIGNUP]: {
        title: "Welcome to Sochitech",
        message: `Hi ${name}, your account has been created successfully.`,
        emailSubject: "Welcome to Sochitech",
      },
      [emailEventEnum.FORGOT_PASSWORD]: {
        title: "Forgot Password",
        message: `Hi ${name}, use this OTP to reset your password.`,
        emailSubject: "Forgot Password",
      },
    };

    const content = templates[subject];
    if (!content) throw new BadRequestExeption("Subject invalid");

    emailEvent.emit(subject, {
      to: user.email,
      title: content.title,
      message: content.message,
      otp,
      expiresIn: "10 minutes",
      subject: content.emailSubject,
    });

    await this.cacheService.incrementCache({
      key: this.cacheService.otpTrailsKey({ userId, subject }),
      incr: 1,
    });
  }

  //register logic
  async register(data: RegisterDto): Promise<IUser> {
    let isExists = await this.userRepo.findOne({
      filter: { email: data.email },
      projection: { email: 1 },
    });
    if (isExists) throw new ConflictExeption("Email already exists");
    // data.password = await hashPassword({ plainText: data.password });
    // data.phone = encrypt(data.phone);
    let user: HydratedUser = await this.userRepo.create({ data });

    let { accessToken, refreshToken } = tokenService.generateToken({
      sub: user._id,
    });
    await this.sendOtp({ user, subject: emailEventEnum.SIGNUP });
    return { ...user.toObject(), accessToken, refreshToken } as IUser;
  }

  //confirm email logic
  async confirmEmail(data: ConfirmEmailDto): Promise<IUser> {
    let user = await this.userRepo.findOne({ filter: { email: data.email } });
    if (!user) throw new NotFoundExeption("User not found");

    let userId = user._id.toString();
    let subject = emailEventEnum.SIGNUP;

    await this.verifyOtp({ userId, subject, otp: data.otp });

    user.confirmEmail = true;
    await user.save();
    await this.cacheService.deleteCacheByPrefix({
      prefix: this.cacheService.subjectOtpKey({
        userId,
        subject,
      }),
    });
    return user;
  }
  //verify otp
  async verifyOtp({
    userId,
    subject,
    otp,
  }: {
    userId: string;
    subject: emailEventEnum;
    otp: string;
  }): Promise<void> {
    let blockTtl = await this.cacheService.ttlCache({
      key: this.cacheService.otpBlockedKey({ userId, subject }),
    });
    if (blockTtl > 0) {
      const minutes = Math.ceil(blockTtl / 60);
      throw new UnauthorizedExeption(
        `OTP blocked, try again after ${minutes} minutes`,
      );
    }
    let wrongOtp = await this.cacheService.getCache({
      key: this.cacheService.wrongOtpKey({ userId, subject }),
    });

    if (Number(wrongOtp) >= 5) {
      await this.cacheService.setCache({
        key: this.cacheService.otpBlockedKey({ userId, subject }),
        value: "1",
        ttl: 900,
      });
      throw new TooManyRequests(
        `OTP wrong, try again after ${900 / 60} minutes`,
      );
    }
    let cachedOtp = await this.cacheService.getCache({
      key: this.cacheService.subjectOtpKey({
        userId,
        subject,
      }),
    });
    if (!cachedOtp || String(cachedOtp) !== String(otp)) {
      await this.cacheService.incrementCache({
        key: this.cacheService.wrongOtpKey({ userId, subject }),
        incr: 1,
      });
      throw new BadRequestExeption("OTP invalid");
    }
  }
  //login logic
  async login({ email, password, fcmToken }: LoginDto): Promise<IUser> {
    let user = await userRepo.findOne({
      filter: { email },
      projection: { email: 1, password: 1, confirmEmail: 1 },
      options: { lean: true },
    });

    if (!user) throw new UnauthorizedExeption("Invalid email or password");

    if (!user.confirmEmail) throw new ForbiddenExeption("Email not confirmed");

    let matchPassword = await comparePassword({
      plainText: password,
      encrypted: user.password ?? "",
    });

    if (!matchPassword)
      throw new UnauthorizedExeption("Invalid email or password");
    let userTokens = await this.notificationService.getFcmTokens({
      userId: user._id.toString(),
    });
    if (userTokens.length > 0) {
      await this.notificationService.sendNotifications({
        tokens: userTokens,
        title: "New Login",
        body: "you have new login from a new device",
      });
    }
    if (fcmToken && !userTokens.includes(fcmToken)) {
      await this.notificationService.addFcmToken({
        userId: user._id.toString(),
        fcmToken,
      });
    }
    let { accessToken, refreshToken } = tokenService.generateToken({
      sub: user._id,
    });

    return { ...user, accessToken, refreshToken } as IUser;
  }

  //google login
  async googleLogin(data: {
    idToken: string;
  }): Promise<IUser & { status: number }> {
    const ticket = await this.client.verifyIdToken({
      idToken: data.idToken,
      audience: Google_Client_ID,
    });
    const payload = ticket.getPayload();
    if (!payload) throw new NotFoundExeption();
    let { name, picture, email_verified, email } = payload;

    if (!email_verified) throw new UnauthorizedExeption("Email not verified");
    let user = await this.userRepo.findOne({ filter: { email: email! } });
    let status = 200;

    if (!user) {
      user = await this.userRepo.create({
        data: {
          email: email!,
          fullName: name!,
          image: picture!,
          provider: providerEnum.GOOGLE,
        },
      });
      status = 201;
    }
    const tokens = tokenService.generateToken({ sub: user._id }, {}, user.role);
    return { ...user.toObject(), ...tokens, status } as IUser & {
      status: number;
    };
  }
  //profile logic
  async profile(id: string) {
    let user = await this.userRepo.findOne({
      filter: { _id: Types.ObjectId.createFromHexString(id) },
      options: {
        lean: true,
      },
      projection: {
        firstName: 1,
        lastName: 1,
        email: 1,
        phone: 1,
      },
    });
    if (!user) {
      throw new Error("User not found");
    }
    return user;
  }

  //get users logic
  async getUsers(page: number, limit: number) {
    let users = await this.userRepo.pagination({
      filter: {},
      page,
      limit,
    });
    return users;
  }
}

export const authService = new AuthService();
