import createHttpError from "http-errors";
import usermodel from "./usermodel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { config } from "../config/config.js";

const createuser = async (req, res, next) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    const err = createHttpError(400, "All fields are required");

    return next(err);
  }

  //check user if it is exists or not
  try {
    const user = await usermodel.findOne({ email });

    if (user) {
      const error = createHttpError(400, "user already exist with this email");

      return next(error);
    }
  } catch (err) {
    return next(createHttpError(500, "error while getting user"));
  }

  //password  hash

  const hashedpassword = await bcrypt.hash(password, 10);

  //create new user

  let newuser;
  try {
    newuser = await usermodel.create({
      name,
      email,
      password: hashedpassword,
    });
  } catch (err) {
    return next(createHttpError(500, "error while creaing user"));
  }

  //sign jwttoken

  try {
    const token = jwt.sign({ sub: newuser._id }, config.jwtsecret, {
      expiresIn: "7d",
    });

    res.status(201).json({ accesstoken: token });
  } catch (error) {
    return next(500, "error while siging token");
  }
};

const loginuser = async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(createHttpError(400, "All fields are required"));
  }

  let user;
  try {
    user = await usermodel.findOne({ email });

    if (!user) {
      return next(createHttpError(404, "user not found"));
    }
  } catch (err) {
    return next(createHttpError(500, "Error While getting user"));
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    return next(createHttpError(400, "username or password incorrect"));
  }

  try {
    const token = jwt.sign({ sub: user._id }, config.jwtsecret, {
      expiresIn: "7d",
    });

    res.status(200).json({ accesstoken: token });
  } catch (error) {
    return next(500, "error while siging token");
  }
};

export { createuser, loginuser };
