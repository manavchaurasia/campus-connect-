import mongoose from "mongoose";
import dns from "dns";

try {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
} catch {
  // Use system DNS if custom DNS override is unavailable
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

  connectPromise = mongoose
    .connect(uri, {
      serverSelectionTimeoutMS: 10000,
    })
    .then((conn) => {
      console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
      return true;
    })
    .catch((error) => {
      console.error(`Database connection error: ${error.message}`);
      connectPromise = null;
      return false;
    });

  return connectPromise;
};

export default connectDB;
