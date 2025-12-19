import cloudinary from "../config/cloudnery.js";
import path from "node:path";
import createHttpError from "http-errors";
import bookmodel from "./bookmodel.js";
import fs from "node:fs";
const __dirname = import.meta.dirname;

const createbook = async (req, res, next) => {
  try {
    const { title, genre } = req.body;

    //upload cover image
    const coverImageMimeType = req.files.coverImage[0].mimetype
      .split("/")
      .at(-1);
    const fileName = req.files.coverImage[0].filename;
    const filepath = path.resolve(
      __dirname,
      "../../public/data/upload",
      fileName
    );

    const uploadresult = await cloudinary.uploader.upload(filepath, {
      filename_override: fileName,
      folder: "book-covers",
      format: coverImageMimeType,
    });

    //upload pdf
    const bookfilename = req.files.file[0].filename;
    const bookfilepath = path.resolve(
      __dirname,
      "../../public/data/upload",
      bookfilename
    );
    const bookfileuploaresult = await cloudinary.uploader.upload(bookfilepath, {
      resource_type: "raw",
      filename_override: bookfilename,
      folder: "book-pdf",
      format: "pdf",
    });

    // console.log("upoadresut", uploadresult);
    // console.log("bookfileuploa", bookfileuploaresult);

    // console.log("userid", req.userid);

    //upload data to database

    const newbook = await bookmodel.create({
      title,
      genre,
      author: req.userid,
      coverImage: uploadresult.secure_url,
      file: bookfileuploaresult.secure_url,
    });

    //delete temporory file
    try {
      await fs.promises.unlink(filepath);
      await fs.promises.unlink(bookfilepath);
    } catch (error) {
      return next(createHttpError(500, "Error while Deleting File"));
    }

    res.status(201).json({
      id: newbook._id,
    });
  } catch (error) {
    return next(createHttpError(500, "error whie uploading files"));
  }
};

const updatebook = async (req, res, next) => {
  const { title, genre } = req.body;
  const files = req.files;
  const bookId = req.params.bookId;

  //find book using id
  const book = await bookmodel.findOne({ _id: bookId });

  if (!book) {
    return next(createHttpError(404, "book not Found"));
  }

  if (book.author.toString() !== req.userid) {
    return next(createHttpError(403, "You are not Authorize"));
  }

  let completeCoverImage = "";

  if (files.coverImage) {
    const coverImageMimeType = files.coverImage[0].mimetype.split("/").at(-1);
    const fileName = files.coverImage[0].filename;
    const filepath = path.resolve(
      __dirname,
      "../../public/data/upload",
      fileName
    );

    completeCoverImage = fileName;

    const uploadresult = await cloudinary.uploader.upload(filepath, {
      filename_override: fileName,
      folder: "book-covers",
      format: coverImageMimeType,
    });

    completeCoverImage = uploadresult.secure_url;
    await fs.promises.unlink(filepath);
  }

  //check if file field exits

  let completefiename = "";

  if (files.file) {
    const bookfilename = files.file[0].filename;
    const bookfilepath = path.resolve(
      __dirname,
      "../../public/data/upload",
      bookfilename
    );

    completefiename = bookfilename;

    const bookfileuploaresult = await cloudinary.uploader.upload(bookfilepath, {
      resource_type: "raw",
      filename_override: completefiename,
      folder: "book-pdf",
      format: "pdf",
    });

    completefiename = bookfileuploaresult.secure_url;
    await fs.promises.unlink(bookfilepath);
  }

  const updatedbook = await bookmodel.findOneAndUpdate(
    {
      _id: bookId,
    },
    {
      title: title,
      genre: genre,
      coverImage: completeCoverImage ? completeCoverImage : book.coverImage,
      file: completefiename ? completefiename : book.file,
    },
    {
      new: true,
    }
  );
  res.json(updatedbook);
};

//list all books
const listbooks = async (req, res, next) => {
  try {
    const book = await bookmodel.find();
    res.json(book);
  } catch (error) {
    return next(createHttpError(500, "error while getting Books"));
  }
};

//get singal book
const getbookbyid = async (req, res, next) => {
  const bookid = req.params.bookID;

  try {
    const book = await bookmodel.findOne({ _id: bookid });
    if (!book) {
      return next(createHttpError(404, "Book not found "));
    }
    res.json(book);
  } catch (error) {
    return next(createHttpError(500, "error while getting Books"));
  }
};

//delete book

const deletebook = async (req, res, next) => {
  const bookid = req.params.bookID;

  try {
    const book = await bookmodel.findOne({ _id: bookid });
    if (!book) {
      return next(createHttpError(404, "Book not found "));
    }
    //check authorization
    if (book.author.toString() !== req.userid) {
      return next(createHttpError(403, "You are not Authorize"));
    }

    const coverfilesplit = book.coverImage.split("/");
    const coverimagepubicid =
      coverfilesplit.at(-2) + "/" + coverfilesplit.at(-1)?.split(".").at(-2);

    const bookfilesplit = book.file.split("/");
    const filepubicid = bookfilesplit.at(-2) + "/" + bookfilesplit.at(-1);

    // console.log("coverfies", coverimagepubicid);
    // console.log("fies", filepubicid);

    try {
      await cloudinary.uploader.destroy(coverimagepubicid);
      await cloudinary.uploader.destroy(filepubicid, {
        resource_type: "raw",
      });

      await bookmodel.deleteOne({ _id: bookid });

      res.sendStatus(204);
    } catch (error) {
      return next(createHttpError(500, "Error while deleting cloudy file"));
    }
  } catch (error) {
    return next(createHttpError(500, "error while deleting Books"));
  }
};
export { createbook, updatebook, listbooks, getbookbyid, deletebook };
