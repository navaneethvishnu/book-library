import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import booksRouter from "./routes/bookRoutes.js";

dotenv.config();

const PORT: number = Number(process.env.PORT) || 5000;
const app = express();
app.use("/uploads", express.static("dist/src/uploads"));
app.use(express.static("dist/public"));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api", booksRouter);

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`server running on port ${PORT}`));
  })
  .catch((err: unknown) => console.log(err));
