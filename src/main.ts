import cors from "cors";
import express, { Application, NextFunction, Request, Response } from "express";
import * as routers from "./module/index";
import { cloudService, errorHandler } from "./common";
import { connectDB } from "./database/connection";
import { PORT } from "./config/config.service";
import { pipeline } from "node:stream";
import { WritableStream } from "node:stream/web";
import { ReadableStream } from "node:stream/web";
import { promisify } from "node:util";
const app: Application = express();

app.use(express.json());

//cors middleware
app.use(
  (req: Request, res: Response, next: NextFunction) => {
    next();
  },
  cors({
    origin: function (
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void,
    ) {
      callback(null, true);
    },
  }),
);
let s3Pipeline = promisify(pipeline);

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
});

app.get("/", (req: Request, res: Response, next: NextFunction) => {
  res.status(200).json({ message: "Hello World" });
});

app.get(
  "/file/*path",
  async (req: Request, res: Response, next: NextFunction) => {
    const download = req.query.download === "true";
    let key: string = (req.params.path as string[]).join("/");
    let file = await cloudService.getFile({
      key: key,
      download: download ? "true" : "false",
    });
    if (download === true) {
      res.setHeader("Content-Disposition", `attachment; filename="${key}"`);
    } else {
      res.setHeader("Content-Disposition", "inline");
    }
    s3Pipeline(file.Body as ReadableStream, res);
  },
);

app.use("/api/auth", routers.authRouter);
app.use("/user", routers.userRouter);
app.use(errorHandler);
