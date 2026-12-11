import express from "express";
import {
  addNewBook,
  deleteBookById,
  getAllBooks,
  getBookById,
  updateBook,
} from "../controllers/bookController.js";
import upload from "../middleware/upload.js";

const router = express.Router();

router.post("/books", upload.single("coverImage"), addNewBook);

router.get("/books", getAllBooks);

router.get("/books/:id", getBookById);

router.put("/books/:id", upload.single("coverImage"), updateBook);

router.delete("/books/:id", deleteBookById);

export default router;
