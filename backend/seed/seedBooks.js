import mongoose from "mongoose";
import dotenv from "dotenv";
import { readFile } from "node:fs/promises";
import { finished } from "node:stream/promises";
import { fileTypeFromBuffer } from "file-type";

import Book from "../models/Book.js";
import { books } from "./books.js";
import { initGridFS, getGridFSBucket } from "../config/gridfs.js";

dotenv.config();

const seedBooks = async () => {

  try {

    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB Connected");

    initGridFS();

    const bucket = getGridFSBucket();

    for (const book of books) {

      const existingBook = await Book.findOne({
        title: book.title,
        author: book.author
      });

      if (existingBook) {
        console.log(`Skipped: ${book.title}`);
        continue;
      }

      const imagePath = new URL(`./covers/${book.coverFile}`, import.meta.url);

      const buffer = await readFile(imagePath);

      const fileType = await fileTypeFromBuffer(buffer);

      if (!fileType || !["image/jpeg", "image/png", "image/webp"].includes(fileType.mime)) {
        throw new Error(`Invalid cover image: ${book.coverFile}`);
      }

      const uploadStream = bucket.openUploadStream(
        book.coverFile,
        {
          metadata: {
            contentType: fileType.mime
          }
        }
      );

      const uploadCompleted = finished(uploadStream);

      uploadStream.end(buffer);

      await uploadCompleted;

      try {

        const { coverFile, ...bookData } = book;

        await Book.create({
          ...bookData,
          coverImage: uploadStream.id
        });

      } catch (error) {

        await bucket.delete(uploadStream.id);

        throw error;

      }

      console.log(`Inserted: ${book.title}`);

    }

    console.log("Book seeding completed");

  } catch (error) {

    console.error("Seeding failed:", error);

    process.exitCode = 1;

  } finally {

    await mongoose.disconnect();

  }

};

seedBooks();