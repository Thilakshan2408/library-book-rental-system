import Cart from "../models/Cart.js";
import mongoose from "mongoose";
import Book from "../models/Book.js";

export const getCart = async (req, res) => {
  try {

    const cart = await Cart.findOne({
      user: req.user._id
    }).populate("items.book");

    return res.status(200).json({
      cart: cart || {
        user: req.user._id,
        items: []
      }
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      message: "Internal server error"
    });

  }
};

export const addToCart = async (req, res) => {
  try {

    const { bookId, format, quantity = 1 } = req.body;

    if (!mongoose.isObjectIdOrHexString(bookId)) {
      return res.status(400).json({
        message: "Invaild book ID"
      });
    }

    const allowedFormats = [
      "Hardcover",
      "Paperback",
      "E-Book"
    ];

    if (!allowedFormats.includes(format)) {
      return res.status(400).json({
        message: "Invalid book format"
      });
    }

    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        message: "Invalid quantity"
      });
    }

    const book = await Book.findById(bookId);

    if (!book) {
      return res.status(404).json({
        message: "Book not found"
      });
    }

    const selectedFormat = book.formats.find(item => item.format === format);

    if (!selectedFormat) {
      return res.status(400).json({
        message: "Selected format is not available for this book"
      });
    }

    let cart = await Cart.findOne({
      user: req.user._id
    });

    if (!cart) {
      cart = new Cart({
        user: req.user._id,
        items: []
      });
    }

    const existingItem = cart.items.find((item) => (
      item.book.toString() === bookId.toLowerCase() && item.format === format
    ));

    const newQuantity = existingItem ? (existingItem.quantity + quantity) : quantity;

    if (newQuantity > selectedFormat.availableCopies) {
      return res.status(409).json({
        message: "Insufficient available copies",
        availableCopies: selectedFormat.availableCopies
      });
    }

    if (existingItem) {
      existingItem.quantity = newQuantity;
    } else {
      cart.items.push({
        book: bookId,
        format,
        quantity
      });
    }

    await cart.save();

    await cart.populate("items.book");

    return res.status(200).json({
      message: "Book added to cart successfully",
      cart
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      message: "Internal server error"
    });

  }
};

export const updateCartItem = async (req, res) => {
  try {

    const { itemId } = req.params;

    const { quantity } = req.body;

    if (!mongoose.isObjectIdOrHexString(itemId)) {
      return res.status(400).json({
        message: "Invalid cart item ID"
      });
    }

    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        message: "Invalid quantity"
      });
    }

    const cart = await Cart.findOne({
      user: req.user._id
    });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found"
      });
    }

    const cartItem = cart.items.id(itemId);

    if (!cartItem) {
      return res.status(404).json({
        message: "Cart item not found"
      });
    }

    const book = await Book.findById(cartItem.book);

    if (!book) {
      return res.status(404).json({
        message: "Book not found"
      });
    }

    const selectedFormat = book.formats.find(item => item.format === cartItem.format);

    if (!selectedFormat) {
      return res.status(409).json({
        message: "Selected format is no longer available"
      });
    }

    if (quantity > selectedFormat.availableCopies) {
      return res.status(409).json({
        message: "Insufficient available copies",
        availableCopies: selectedFormat.availableCopies
      });
    }

    cartItem.quantity = quantity;

    await cart.save();

    await cart.populate("items.book");

    return res.status(200).json({
      message: "Cart item updated successfully",
      cart
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      message: "Internal server error"
    });

  }
};

export const removeCartItem = async (req, res) => {
  try {

    const { itemId } = req.params;

    if (!mongoose.isObjectIdOrHexString(itemId)) {
      return res.status(400).json({
        message: "Invalid cart item ID"
      });
    }

    const cart = await Cart.findOne({
      user: req.user._id
    });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found"
      });
    }

    const cartItem = cart.items.id(itemId);

    if (!cartItem) {
      return res.status(404).json({
        message: "Cart item not found"
      });
    }

    cart.items.pull(itemId);

    await cart.save();

    await cart.populate("items.book");

    return res.status(200).json({
      message: "Cart item removed successfully",
      cart
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      message: "Internal server error"
    });

  }
};

export const mergeCart = async (req, res ) => {
  try {

    const { items } = req.body || {};

    if (!Array.isArray(items) || items.length > 100) {
      return res.status(400).json({
        message: "Invalid cart items"
      });
    }

    const allowedFormats = [
      "Hardcover",
      "Paperback",
      "E-Book"
    ];

    // validate all incoming items
    for (const item of items) {
      if (
        !item ||
        typeof item.bookId !== "string" ||
        !mongoose.isObjectIdOrHexString(item.bookId) ||
        !allowedFormats.include(item.format) ||
        !Number.isSageInteger(item.quantity) ||
        item.quantity < 1
      ) {
        return res.status(400).json({
          message: "Invalid cart item"
        });
      }
    }

    let cart = await Cart.findOne({
      user: req.user._id
    });

    if (!cart) {
      cart = new Cart({
        user: req.user_id,
        items: []
      });
    }

    // retrive all requested books
    const bookIds = items.map(item => item.bookId);

    const books = await Book.find({
      _id: { $in: bookIds }
    });

    const bookMap = new Map(books.map(book => [ book._id.toString, book ]));

    // Merge guest cart items
    for (const item of items) {
      const bookId = item.bookId.toLowerCase();
      
      const book = bookMap.get(bookId);

      if (!book) {
        return res.status(404).json({
          message: "Book not found",
          bookId
        });
      }
      
      const selectedFormat = book.formats.find(entry => entry.format === item.format);

      if (!selectedFormat) {
        return res.status(400).json({
          message: "Selected format is not available",
          bookId,
          format: item.format
        });
      }

      const existingItem = cart.items.find(entry => entry.book.toString() === bookId && entry.format === item.format);

      const newQuantity = existingItem ? (existingItem.quantity + item.quantity) : item.quantity;

      if (newQuantity > selectedFormat.availableCopies) {
        return res.status(409).json({
          message: "Insufficient available copies",
          bookId,
          format: item.format,
          availableCopies: selectedFormat.availableCopies
        });
      }

      if (existingItem) {
        existingItem.quantity = newQuantity;
      } else {
        cart.items.push({
          book: bookId,
          format: item.format,
          quantity: item.quantity
        });
      }
    }

    await cart.save();

    await cart.populate("items.book");

    return res.status(200).json({
      message: "Cart merged successfully",
      cart
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      message: "Internal server error"
    });

  }
};