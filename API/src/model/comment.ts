import mongoose, { Schema } from "mongoose";
import { IComment } from "../interfaces/IComment";

const SEVEN_DAYS_IN_SECONDS = 7 * 24 * 60 * 60;

const CommentSchema = new Schema<IComment>(
  {
    roomId: { type: String, required: true },
    author: { type: String, required: true },
    catName: { type: String, required: true },
    justification: { type: String, required: true }
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: false },
    versionKey: false
  }
);

// Consultas por sala, de la más nueva a la más vieja (paginación con cursor sobre _id)
CommentSchema.index({ roomId: 1, _id: -1 });

// TTL: MongoDB borra cada documento 7 días después de su created_at
CommentSchema.index({ created_at: 1 }, { expireAfterSeconds: SEVEN_DAYS_IN_SECONDS });

const Comment = mongoose.model<IComment>("Comment", CommentSchema);
export default Comment;
