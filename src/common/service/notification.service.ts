import { App, cert, initializeApp } from "firebase-admin";
import { getMessaging } from "firebase-admin/messaging";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

export class NotificationService {
  private client: App;
  constructor() {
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
    getMessaging(this.client).send({
      token,
      notification: {
        title,
        body,
        ...(imageUrl ? { image: imageUrl } : {}),
      },
    });
  }
}

export const notificationService = new NotificationService();
