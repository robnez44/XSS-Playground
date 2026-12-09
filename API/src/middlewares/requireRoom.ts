import type { Request, Response, NextFunction } from "express";
import { roomIdSchema } from "../schemas/comment.schema";

export function requireRoom(req: Request, res: Response, next: NextFunction): void {
  const parsed = roomIdSchema.safeParse(req.get("X-Room-Id"));

  if (!parsed.success) {
    res.status(400).json({ error: "Missing or invalid X-Room-Id header" });
    return;
  }

  req.roomId = parsed.data;
  next();
}
