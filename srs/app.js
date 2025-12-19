import express from "express";
import globalerrorhandler from "./middlewares/globalerrorhandler.js";
import userrouter from "./user/userrouter.js";
import bookrouter from "./book/bookRouter.js";
import cors from "cors";
import { config } from "./config/config.js";

const app = express();
app.use(
  cors({
    origin: config.frontenddomain,
  })
);
app.use(express.json());

//routes

app.get("/", (req, res, next) => {
  res.json({
    Message: "hello form server",
  });
});

app.use("/api/users", userrouter);
app.use("/api/books", bookrouter);
//global error handler

app.use(globalerrorhandler);
export default app;
