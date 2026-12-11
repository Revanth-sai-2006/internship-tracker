import mongoose from "mongoose";

// Connects to MongoDB once at startup. Exits the process if the URI is missing
// or the connection fails, so the server never runs without a database.
export async function connectDB(uri) {
  if (!uri) {
    console.error("MONGODB_URI is not set. Copy .env.example to .env and fill it in.");
    process.exit(1);
  }
  try {
    await mongoose.connect(uri);
    console.log("MongoDB connected");
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  }
}
