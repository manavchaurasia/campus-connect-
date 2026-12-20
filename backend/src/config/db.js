import mongoose from "mongoose";
import dns from "dns";

if (!process.env.VERCEL) {
  try {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
  } catch {
    // Use system DNS if custom DNS override is unavailable
  }
}

export function getMongoUri() {
  return process.env.MONGODB_URI || process.env.MONGO_URI || "";
}

export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

let connectPromise = null;

const connectDB = async () => {
  if (isDbConnected()) return true;
  if (connectPromise) return connectPromise;

  const uri = getMongoUri();
  if (!uri) {
    console.error("MONGODB_URI / MONGO_URI is not defined in environment variables.");
    return false;
  }

  connectPromise = (async () => {
    try {
      if (mongoose.connection.readyState === 3) {
        await mongoose.disconnect().catch(() => {});
      }
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 8000,
        socketTimeoutMS: 45000,
        maxPoolSize: 10,
      });
      console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
      return mongoose.connection.readyState === 1;
    } catch (error) {
      console.error(`Database connection error: ${error.message}`);
      return false;
    } finally {
      // Clear cached promise so frozen/thawed serverless containers always reconnect cleanly if dropped
      connectPromise = null;
    }
  })();

  return connectPromise;
};

export default connectDB;
