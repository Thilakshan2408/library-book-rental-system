import express from "express";
import multer from "multer";
import { upload } from "../middleware/uploadMiddleware.js";
import { protect } from "../middleware/authMiddleware.js";
import { uploadCover, getCover } from "../controllers/imageController.js";

const router = express.Router();

router.post("/upload", protect, upload.single("cover"), uploadCover);
router.get("/:id", getCover);

router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      message: error.message
    });
  }

  if (error.message === "Only JPEG, PNG, and WebP images are allowed") {
    return res.status(400).json({
      message: error.message
    });
  }

  next(error);
});

export default router;