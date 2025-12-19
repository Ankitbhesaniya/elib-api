import express from "express";
import { createuser, loginuser } from "./userController.js";

const userrouter = express.Router();

//routers

userrouter.post("/register", createuser);
userrouter.post("/login", loginuser);

export default userrouter;
