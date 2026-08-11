import mongoose from "mongoose";
import { AppError } from "@/lib/errors";
import { logger } from "@/lib/logger";

const MONGODB_URI = process.env.MONGODB_URI;
const MONGODB_DB = process.env.MONGODB_DB;

let cached = global.momentumMongoose;

if (!cached) {
  cached = global.momentumMongoose = { conn: null, promise: null };
}

export async function connectDb() {
  if (cached.conn) return cached.conn;
  if (!MONGODB_URI) {
    logger.error("MONGODB_URI is not configured.");
    throw new AppError("Database is not configured. Add MONGODB_URI to .env.local.", 503);
  }
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      bufferCommands: false,
      autoIndex: false,
      dbName: MONGODB_DB,
      serverSelectionTimeoutMS: 10_000
    });
  }
  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    logger.error("MongoDB connection failed.", { message: error.message });
    throw new AppError("Database connection failed. Check your MongoDB Atlas network access/IP whitelist and MONGODB_URI.", 503);
  }
  return cached.conn;
}
