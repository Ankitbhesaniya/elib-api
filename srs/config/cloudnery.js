import { v2 as cloudinary } from "cloudinary";
import { config } from "./config.js";

// Configuration
cloudinary.config({
  cloud_name: config.cloudnerycloud,
  api_key: config.cloudneryapikey,
  api_secret: config.cloudneryapisecret, // Click 'View API Keys' above to copy your API secret
});

export default cloudinary;
