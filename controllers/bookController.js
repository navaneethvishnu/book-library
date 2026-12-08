import Book from "../models/Book.js";

export const addNewBook = async (req, res) => {
  try {
    const { title, author, genre, price, publishedYear } = req.body;
    const coverImage = req.file.filename;
    const book = await Book.create({
      title,
      author,
      genre,
      price: Number(price),
      publishedYear: Number(publishedYear),
      coverImage,
    });
    res
      .status(201)
      .json({ status: "success", message: "Book created successfully" });
  } catch (error) {
    res.status(500).json({
      status: "error",
      error: error.message,
    });
  }
};

export const getAllBooks = async (req, res) => {
  try {
    const books = await Book.find();
    res.status(200).json({
      status: "success",
      data: books,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      error: error.message,
    });
  }
};

export const getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    res.status(200).json({
      status: "success",
      data: book,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      error: error.message,
    });
  }
};
