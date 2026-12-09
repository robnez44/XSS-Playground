import mongoose from "mongoose";

mongoose.set("sanitizeFilter", true);

const getConnection = async () => {
  try {
    await mongoose.connect(process.env.DATABASE_URL as string);
    console.log("MongoDB connected");
  } catch (error) {
    console.error("Error connecting to MongoDB:", error);
    process.exit(1);
  }
};

export default getConnection;