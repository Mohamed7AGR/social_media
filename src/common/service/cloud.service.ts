import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import {
  AWS_ACCESS_KEY_ID,
  AWS_BUCKET_NAME,
  AWS_REGION,
  AWS_SECRET_ACCESS_KEY,
  PRESIGNED_URL_EXPIRES_IN,
} from "../../config/config.service";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { readFileSync, unlinkSync } from "node:fs";
import { Upload } from "@aws-sdk/lib-storage";
import { Progress } from "@aws-sdk/lib-storage";
import { ReadableStream } from "node:stream/web";

export class CloudService {
  private client: S3Client;
  constructor() {
    this.client = new S3Client({
      region: AWS_REGION,
      credentials: {
        accessKeyId: AWS_ACCESS_KEY_ID,
        secretAccessKey: AWS_SECRET_ACCESS_KEY,
      },
    });
  }

  //upload single file
  async uploadFile({
    file,
    folder,
  }: {
    file: Express.Multer.File;
    folder: string;
  }) {
    let path = `${folder}/${file.originalname}`;

    let command = new PutObjectCommand({
      Bucket: AWS_BUCKET_NAME,
      Key: path,
      Body: file.buffer ? file.buffer : readFileSync(file.path!),
      ContentType: file.mimetype,
      ACL: "public-read",
    });
    await this.client.send(command);
    return path;
  }
  //upload presigned url
  async uploadPresignedUrl({
    fileName,
    folder,
    contentType,
  }: {
    fileName: string;
    folder: string;
    contentType: string;
  }) {
    let path = `${folder}/${fileName}`;

    let command = new PutObjectCommand({
      Bucket: AWS_BUCKET_NAME,
      Key: path,
      ...(contentType ? { ContentType: contentType } : {}),
      ACL: "public-read",
    });
    let url = await getSignedUrl(this.client, command, {
      expiresIn: PRESIGNED_URL_EXPIRES_IN,  
    });
    return { url, path };
  }

  //upload multiple files
  async uploadFiles({
    files,
    folder,
  }: {
    files: Express.Multer.File[];
    folder: string;
  }) {
    let promises: Promise<string>[] = [];
    for (let file of files) {
      let promise = this.uploadFile({
        file,
        folder,
      });
      promises.push(promise);
    }
    return await Promise.all(promises);
  }

  //upload large file
  async uploadLargeFile({
    file,
    folder,
  }: {
    file: Express.Multer.File;
    folder: string;
  }) {
    let path = `${folder}/${file.originalname}`;
    let command: Upload = new Upload({
      client: this.client,
      params: {
        Bucket: AWS_BUCKET_NAME,
        Body: file.buffer ? file.buffer : readFileSync(file.path!),
        Key: path,
        ContentType: file.mimetype,
        ACL: "public-read",
      },
    });
    command.on("httpUploadProgress", (prog: Progress) => {
      console.log(prog);
      console.log((prog.loaded! / prog.total!) * 100);
    });
    await command.done();
    return path;
  }

  //get file
  async getFile({ key, download }: { key: string; download: string }) {
    let command = new GetObjectCommand({
      Bucket: AWS_BUCKET_NAME,
      Key: key,
      ResponseContentDisposition:
        download === "true" ? `attachment` : undefined,
    });
    let response = await this.client.send(command);
    return response;
  }

  //delete file
  async deleteFile({ key }: { key: string }) {
    let command = new DeleteObjectCommand({
      Bucket: AWS_BUCKET_NAME,
      Key: key,
    });
    await this.client.send(command);
  }
}

export const cloudService = new CloudService();
