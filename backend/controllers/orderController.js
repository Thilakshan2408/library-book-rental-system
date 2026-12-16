import mongoose from "mongoose";
import Cart from "../models/Cart.js";
import Book from "../models/Book.js";
import Order from "../models/Order.js";
import { sendRentalConfirmation } from "../services/emailService.js"

const RENTAL_FEE = 200;
const RENTAL_DAYS = 14;

export const checkout = async (req, res) => {
  let session;

  try {

    session = await mongoose.startSession();

    let order;

    await session.withTransaction(async () => {
      const cart = await Cart.findOne({
        user: req.user._id
      }).session(session);

      if (!cart || cart.items.length === 0) {
        throw Object.assign(new Error("Cart is empty"), { statusCode: 400 });
      }

      const orderItems = [];
      let totalFee = 0;

      for (const item of cart.items) {
        const book = await Book.findById(item.book).session(session);

        if (!book) {
          throw Object.assign(new Error("Book not found"), { statusCode: 404 });
        }

        const selectedFormat = book.formats.find(entry => entry.format === item.format);

        if (!selectedFormat || selectedFormat.availableCopies < item.quantity) {
          throw Object.assign(new Error(`Insufficient stock for ${book.title} (${item.format})`), { statusCode: 409 });
        }

        selectedFormat.availableCopies -= item.quantity;

        await book.save({ session });

        orderItems.push({
          book: book._id,
          title: book.title,
          format: item.format,
          quantity: item.quantity,
          rentalFee: RENTAL_FEE
        });

        totalFee += RENTAL_FEE * item.quantity;
      }

      const dueDate = new Date(Date.now(), RENTAL_DAYS * 24 * 60 * 60 * 1000);

      order = new Order({
        user: req.user._id,
        items: orderItems,
        totalFee,
        dueDate
      });

      await order.save({ session });

      cart.items = [];

      await cart.save({ session })
    })

    let emailSent = false;

    try {

      await sendRentalConfirmation(req.user, order);
      emailSent = true;

    } catch (emailError) {

      console.error("Failed to send confirmation email", emailError);

    }

    return res.status(201).json({
      message: "Checkout completed succesfully",
      order,
      emailSent
    });

  } catch (error) {

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        message: error.message
      });
    }

    console.error(error);

    return res.status(500).json({
      message: "Internal server error"
    });

  } finally {

    if (session) {
      await session.endSession();
    }

  }
};

export const getOrders = async (req, res) => {
  try {

    const orders = await Order.find({
      user: req.user._id
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      orders
    });
    
  } catch (error) {

    console.error(error);

    return res.status(500).json({
      message: "Internal server error"
    });

  }
};