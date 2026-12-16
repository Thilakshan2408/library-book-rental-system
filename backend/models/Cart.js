import mongoose from "mongoose";

const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true
  },
  items: [
    {
      book: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Book",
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
        default: 1,
        validate: Number.isInteger
      }
    }
  ]
}, { timestamps: true });

const Cart = mongoose.model("Cart", cartSchema);
export default Cart;