import { fileTypeFromBuffer } from "file-type";
import { getGridFSBucket } from "../config/gridfs.js";
import mongoose from "mongoose";

export const uploadCover = async (req, res) => {
  try {

    if (!req.file) {
      return res.status(400).json({
        message: "Book cover image is required"
      });
    }

    const fileType = await fileTypeFromBuffer(req.file.buffer);

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!fileType || !allowedTypes.includes(fileType.mime)) {
      return res.status(400).json({
        message: "Invalid image file"
      });
    }

    const bucket = getGridFSBucket();

    const uploadStream = bucket.openUploadStream(
      req.file.originalname,
      {
        metadata: {
          contentType: fileType.mime
        }
      }
    );

    uploadStream.on("error", (error) => {
      console.error(error);

      return res.status(500).json({
        message: "Image upload failed"
      });
    });

    uploadStream.on("finish", () => {
      return res.status(201).json({
        message: "Image uploaded successfully",
        fileId: uploadStream.id
      });
    });

    uploadStream.end(req.file.buffer);

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

export const getCover = async (req, res) => {

  try {

    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        message: "Invalid image ID"
      });
    }

    const bucket = getGridFSBucket();
    const fileId = new mongoose.Types.ObjectId(id);

    const file = await bucket.find({
      _id: fileId
    }).next();

    if (!file) {
      return res.status(404).json({
        message: "Image not found"
      });
    }

    res.setHeader("Content-Type", file.metadata.contentType);
    res.setHeader("Content-Length", file.length);
    res.setHeader("X-Content-Type-Options", "nosniff");

    const downloadStream = bucket.openDownloadStream(fileId);

    downloadStream.on("error", (error) => {
      console.error(error);

      if (!res.headersSent) {
        res.removerHeader("Content-Length");

        return res.status(500).json({
          message: "Image retrieval failed"
        });
      }

      res.destroy();
    });

    downloadStream.pipe(res);

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      message: "Internal server error"
    });

  }
};