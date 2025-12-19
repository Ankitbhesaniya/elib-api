import { config as conf } from "dotenv";

conf();

const _config = {
  port: process.env.PORT,
  database_url: process.env.MONGODB_CONNECT,
  env: process.env.NODE_ENV,
  jwtsecret: process.env.jwt_secret,
  cloudnerycloud: process.env.CLOUD_NAME,
  cloudneryapikey: process.env.CLOUD_API_KEY,
  cloudneryapisecret: process.env.CLOUD_API_SECRET,
  frontenddomain: process.env.FRONTEND_DOMAIN,
};

export const config = Object.freeze(_config);
