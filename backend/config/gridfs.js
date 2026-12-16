import mongoose from "mongoose";

let bucket;

export const initGridFS = () => {
  bucket = new mongoose.mongo.GridFSBucket(
    mongoose.connection.db,
    {
      bucketName: "bookCovers"
    }
  );
};

export const getGridFSBucket = () => {
  if (!bucket) {
    throw new Error("GridFS bucket is not initialized");
  }

  return bucket;
};