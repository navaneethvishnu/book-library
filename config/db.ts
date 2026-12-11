import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const MONGO_URI = process.env.MONGO_URI;
    if (!MONGO_URI) {
      throw new Error("MONGO_URI is not defined");
    }
    await mongoose.connect(MONGO_URI);
    console.log("DB connected successfully");
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.log("DB connecting failed", error.message);
    } else {
      console.log(error);
    }
    process.exit(1);
  }
};

export default connectDB;
