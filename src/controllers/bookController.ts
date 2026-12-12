import Book from "../models/Book.js";
import fs from "fs";
import { fileURLToPath } from "url";
import path from "path";
import { Request, Response } from "express";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(path.dirname(__filename));
interface UpdateBookDetails {
  title: string;
  author: string;
  genre: string;
  price: number;
  publishedYear: number;
  coverImage?: string;
}

export const addNewBook = async (req: Request, res: Response) => {
  try {
    const { title, author, genre, price, publishedYear } = req.body;
    const coverImage = req.file?.filename;
    const book = await Book.create({
      title,
      author,
      genre,
      price: Number(price),
      publishedYear: Number(publishedYear),
      coverImage,
    });
    res.status(201).json({
      status: "success",
      message: "Book created successfully",
      data: book,
    });
  } catch (error: unknown) {
    res.status(500).json({
      status: "error",
      error: error instanceof Error ? error.message : "something went wrong",
    });
  }
};

export const getAllBooks = async (req: Request, res: Response) => {
  try {
    const books = await Book.find();
    res.status(200).json({
      status: "success",
      message: "Fetched books successfully",
      data: books,
    });
  } catch (error: unknown) {
    res.status(500).json({
      status: "error",
      error: error instanceof Error ? error.message : "something went wrong",
    });
  }
};

export const getBookById = async (req: Request, res: Response) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({
        status: "error",
        message: "Book not found",
      });
    }
    res.status(200).json({
      status: "success",
      data: book,
    });
  } catch (error: unknown) {
    res.status(500).json({
      status: "error",
      error: error instanceof Error ? error.message : "something went wrong",
    });
  }
};

export const updateBook = async (req: Request, res: Response) => {
  try {
    const { title, author, genre, price, publishedYear } = req.body;
    const updateDetails: UpdateBookDetails = {
      title,
      author,
      genre,
      price: Number(price),
      publishedYear: Number(publishedYear),
    };
    if (req.file) {
      updateDetails.coverImage = req.file.filename;
    }

    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({
        status: "error",
        message: "Book not found",
      });
    }
    const oldImage = book.coverImage;

    const updatedBook = await Book.findByIdAndUpdate(
      req.params.id,
      updateDetails,
      { returnDocument: "after", runValidators: true },
    );

    if (req.file && oldImage) {
      const uploadsPath = path.join(__dirname, "uploads", oldImage);
      fs.unlink(uploadsPath, (err) => {
        if (err) {
          console.log(`${oldImage} deleteing failed`);
          return;
        }
        console.log(`${oldImage} have deleted successfully`);
      });
    }
    res.status(200).json({
      updatedBook,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      error: error instanceof Error ? error.message : "something went wrong",
    });
  }
};

export const deleteBookById = async (req: Request, res: Response) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({
        status: "error",
        message: "Book not found",
      });
    }
    const coverImage = book.coverImage;
    await Book.findByIdAndDelete(req.params.id);
    if (coverImage) {
      const coverImagePath = path.join(__dirname, "uploads", coverImage);
      fs.unlink(coverImagePath, (err) => {
        if (err) {
          console.log(`${coverImage} deleteing failed`);
          return;
        }
        console.log(`${coverImage} have deleted successfully`);
      });
    }
    res.status(200).json({
      status: "success",
      message: "book deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      error: error instanceof Error ? error.message : "something went wrong",
    });
  }
};
