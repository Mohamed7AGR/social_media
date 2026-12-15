import mongoose from "mongoose";
import { DB_URI } from "../config/config.service";

export const connectDB = async () => {
  try {
    await mongoose.connect(DB_URI);
    await mongoose.syncIndexes();
    console.log("Connected to MongoDB");
    
    
  } catch (error:any) {
    console.log(error);
    process.exit(1);
  }
};
