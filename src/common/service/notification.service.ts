import { App, cert, initializeApp } from "firebase-admin";
import { getMessaging } from "firebase-admin/messaging";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cacheService, CacheService } from "./cacheService";

export class NotificationService {
  private client: App;
  private cacheService: CacheService;
  constructor() {
    this.cacheService = cacheService;
    this.client = initializeApp({
      credential: cert(
        JSON.parse(
          readFileSync(
            resolve(
              "./socialmedia-8f9b8-firebase-adminsdk-fbsvc-4944b95780.json",
            ),
          ) as unknown as string,
        ),
      ),
    });
  }

  async sendNotification({
    token,
    title,
    body,
    imageUrl,
  }: {
    token: string;
    title: string;
    body: string;
    imageUrl?: string;
  }): Promise<void> {
    await getMessaging(this.client).send({
      token,
      data: {
        title,
        body,
        ...(imageUrl ? { image: imageUrl } : {}),
      },
    });
  }

  async sendNotifications({
    tokens,
    title,
    body,
    imageUrl,
  }: {
    tokens: string[];
    title: string;
    body: string;
    imageUrl?: string;
  }): Promise<void> {
    await getMessaging(this.client).sendEach(
      tokens.map((token) => ({
        token,
        data: {
          title,
          body,
          ...(imageUrl ? { image: imageUrl } : {}),
        },
      })),
    );
  }

  private key({ userId }: { userId: string }): string {
    return `fcm_tokens:${userId}`;
  }
  async addFcmToken({
    userId,
    fcmToken,
  }: {
    userId: string;
    fcmToken: string;
  }): Promise<void> {
    await this.cacheService.sAdd({
      key: this.key({ userId }),
      value: fcmToken,
    });
  }

  async removeFcmToken({
    userId,
    fcmToken,
  }: {
    userId: string;
    fcmToken: string;
  }): Promise<void> {
    await this.cacheService.sRem({
      key: this.key({ userId }),
      value: fcmToken,
    });
  }

  async getFcmTokens({ userId }: { userId: string }): Promise<string[]> {
    return await this.cacheService.sMem({ key: this.key({ userId }) });
  }

  async getFcmTokenCount({ userId }: { userId: string }): Promise<number> {
    return await this.cacheService.sCard({ key: this.key({ userId }) });
  }

  async removeUserFcm({ userId }: { userId: string }): Promise<void> {
    await this.cacheService.deleteCache({ keys: [this.key({ userId })] });
  }
}

export const notificationService = new NotificationService();
