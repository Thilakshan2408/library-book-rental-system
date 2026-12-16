import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import { initGridFS } from "./config/gridfs.js";
import imageRoutes from "./routes/imageRoutes.js";
import bookRoutes from "./routes/bookRoutes.js"
import cartRoutes from "./routes/cartRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/images", imageRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);

app.get("/", (req, res) => {
  res.send("Book Rental API is running");
});

await mongoose.connect(process.env.MONGODB_URI);

console.log("MongoDB connected");

initGridFS();

console.log("GridFS initialized");

app.listen(process.env.PORT, () => {
  console.log("Server is running");
});