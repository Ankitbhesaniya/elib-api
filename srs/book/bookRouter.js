import path from "node:path";
import express from "express";
import {
  createbook,
  deletebook,
  getbookbyid,
  listbooks,
  updatebook,
} from "./bookcontroller.js";
import multer from "multer";
import authenticate from "../middlewares/authenticate.js";
const __dirname = import.meta.dirname;

const bookrouter = express.Router();
//To handle file and coverimage (middleware)
const upload = multer({
  dest: path.resolve(__dirname, "../../public/data/upload"),
  limits: { fileSize: 3e7 }, // 30mb
});

//routers

//create book
bookrouter.post(
  "/",
  authenticate,
  upload.fields([
    { name: "coverImage", maxCount: 1 },
    { name: "file", maxCount: 1 },
  ]),
  createbook
);

//upadte book
bookrouter.patch(
  "/:bookId",
  authenticate,
  upload.fields([
    { name: "coverImage", maxCount: 1 },
    { name: "file", maxCount: 1 },
  ]),
  updatebook
);

//get all books
bookrouter.get("/", listbooks);

//get singal book

bookrouter.get("/:bookID", getbookbyid);

//delete singal record from db

bookrouter.delete("/:bookID", authenticate, deletebook);

export default bookrouter;
