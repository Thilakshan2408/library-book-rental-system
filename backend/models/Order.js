import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  items: [
    {
      book: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Book",
        required: true
      },
      title: {
        type: String,
        required: true
      },
      format: {
        type: String,
        enum: [ "Hardcover", "Paperback", "E-Book" ],
        required: true
      },
      quantity: {
        type: Number,
        required: true,
        min: 1,
        validate: Number.isInteger
      },
      rentalFees: {
        type: Number,
        required: true,
        min: 0
      }
    }
  ],
  totalFees: {
    type: Number,
    required: true,
    min: 0
  },
  dueDate: {
    type: Date,
    required: true
  }
}, { timestamps: true });

const Order = mongoose.model("Order", orderSchema);
export default Order;