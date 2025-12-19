import mongoose from "mongoose";
import { config } from "./config.js";

const connectDB = async () => {
  try {
    mongoose.connection.on("connected", () => {
      console.log("database connected succesfuuly");
    });

    mongoose.connection.on("error", (err) => {
      console.log("Error in connectiing to database", err);
    });

    await mongoose.connect(config.database_url);
  } catch (error) {
    console.error("Enable to connect database ", error);
    process.exit(1);
  }
};

export default connectDB;
