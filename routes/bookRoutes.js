import express from "express";
import {
  addNewBook,
  getAllBooks,
  getBookById,
} from "../controllers/bookController.js";
import upload from "../middleware/upload.js";

const router = express.Router();

router.post("/books", upload.single("coverImage"), addNewBook);

router.get("/books", getAllBooks);

router.get("/books/:id", getBookById);

export default router;
