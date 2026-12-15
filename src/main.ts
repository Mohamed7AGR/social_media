import express, { Application, NextFunction, Request, Response } from "express";
import * as routers from "./module/index";
import { errorHandler, NotFoundExeption } from "./common";
import { connectDB } from "./database/connection";
import { PORT } from "./config/config.service";
const app: Application = express();

app.use(express.json());
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
});

app.get("/", (req: Request, res: Response, next: NextFunction) => {
  res.status(200).json({ message: "Hello World" });
});
app.use("/api/auth", routers.authRouter);

app.use(errorHandler);
