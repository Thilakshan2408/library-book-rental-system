import express from "express";
import { getCart, addToCart, updateCartItem, removeCartItem, mergeCart } from "../controllers/cartController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getCart);
router.post("/items", protect, addToCart);
router.patch("/items/:itemId", protect, updateCartItem);
router.delete("/items/:itemId", protect, removeCartItem);
router.post("/merge", protect, mergeCart);

export default router;