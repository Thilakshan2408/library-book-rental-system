import Book from "../models/Book.js";
import mongoose from "mongoose";

export const getBooks = async (req, res) => {

  try {

    const { search, category, format, availability, page = "1", limit = "10" } = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      typeof page !== "string" ||
      typeof limit !== "string" ||
      !/^\d+$/.test(page) ||
      !/^\d+$/.test(limit) ||
      !Number.isSafeInteger(pageNumber) ||
      !Number.isSafeInteger(limitNumber) ||
      pageNumber < 1 ||
      limitNumber < 1 ||
      limitNumber > 100
    ) {
      return res.status(400).json({
        message: "Invalid pagination parameters"
      });
    }

    const skip = (pageNumber - 1) * limitNumber;

    if (!Number.isSafeInteger(skip)) {
      return res.status(400).json({
        message: "Invalid page number"
      });
    }

    const filter = {};

    if (search !== undefined) {

      if (typeof search !== "string" || search.length > 100) {
        return res.status(400).json({
          message: "Invalid search query"
        });
      }

      const searchTerm = search.trim();

      if (searchTerm) {
      
        const escapedSearch = searchTerm.replace(
          /[.*+?^$()|[\]\\]/g,
          "\\$&"
        );

        filter.$or = [
          { title: { $regex: escapedSearch, $options: "i" } },
          { author: { $regex: escapedSearch, $options: "i" } },
          { description: { $regex: escapedSearch, $options: "i" } }
        ];

      }

    }

    const allowedCategories = [
      "Fiction",
      "Non-Fiction",
      "Academic",
      "Comics"
    ];

    const allowedFormats = [
      "Hardcover",
      "Paperback",
      "E-Book"
    ];

    const allowedAvailability = [ "available", "all" ];

    if (category !== undefined) {
      if (!allowedCategories.includes(category)) {
        return res.status(400).json({
          message: "Invalid category"
        });
      }

      filter.category = category;
    }

    if (format !== undefined && !allowedFormats.includes(format)) {
      return res.status(400).json({
        message: "Invalid format"
      });
    }

    if (availability !== undefined && !allowedAvailability.includes(availability)) {
      return res.status(400).json({
        message: "Invalid availability"
      });
    }

    const formatFilter = {};

    if (format !== undefined) {
      formatFilter.format = format;
    }

    if (availability === "available") {
      formatFilter.availableCopies = { $gt: 0 };
    }

    if (Object.keys(formatFilter).length > 0) {
      filter.formats = {
        $elemMatch: formatFilter
      };
    }

    const [ books, totalBooks ] = await Promise.all([
      Book.find(filter)
        .sort({ _id: 1 })
        .skip(skip)
        .limit(limitNumber),
      Book.countDocuments(filter)
    ]);

    return res.status(200).json({
      books,
      pagination: {
        currentPage: pageNumber,
        limit: limitNumber,
        totalBooks,
        totalPages: Math.ceil(totalBooks / limitNumber)
      }
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      message: "Internal server error"
    });

  }

};

export const getBookById = async (req, res) => {
  try {

    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        message: "Invalid book ID"
      });
    }

    const book = await Book.findById(id);

    if (!book) {
      return res.status(404).json({
        message: "Book not found"
      });
    }

    return res.status(200).json({
      book
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      message: "Internal server error"
    });

  }

};