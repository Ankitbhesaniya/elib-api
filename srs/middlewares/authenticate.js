import createHttpError from "http-errors";
import jwt from "jsonwebtoken";
import { config } from "../config/config.js";

const authenticate = (req, res, next) => {
  const token = req.header("Authorization");
  if (!token) {
    return next(createHttpError(401, "Authorization token is required"));
  }

  try {
    const parsedtoken = token.split(" ")[1];
    const decoded = jwt.verify(parsedtoken, config.jwtsecret);
    req.userid = decoded.sub;

    next();
  } catch (error) {
    return next(createHttpError(401, "Token Expired"));
  }

  //   console.log("decodedc", decode);
};

export default authenticate;
