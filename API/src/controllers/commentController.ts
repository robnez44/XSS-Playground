import type { Request, Response } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import Comment from "../model/comment";
import { toCommentDTO } from "../dto/comment.dto";
import {
  createCommentSchema,
  listCommentsQuerySchema,
  objectIdSchema,
} from "../schemas/comment.schema";

const PAGE_SIZE = 20;

// GET /comments?before=<id>
export async function getComments(req: Request, res: Response): Promise<void> {
  const parsed = listCommentsQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Parámetro before inválido" });
    return;
  }

  const { before } = parsed.data;
  const filter = before
    ? { roomId: req.roomId, _id: mongoose.trusted({ $lt: before }) }
    : { roomId: req.roomId };

  try {
    // Se pide uno de más para saber si hay otra página sin hacer un count aparte 
    const rows = await Comment.find(filter).sort({ _id: -1 }).limit(PAGE_SIZE + 1).lean();
    const hasMore = rows.length > PAGE_SIZE;
    const page = rows.slice(0, PAGE_SIZE);
    const last = page[page.length - 1];

    res.json({
      comments: page.map(toCommentDTO),
      nextCursor: hasMore && last ? last._id.toString() : null,
    });
  } catch (error) {
    console.error("getComments:", error);
    res.status(500).json({ error: "Error al obtener los comentarios" });
  }
}

// POST /comments
export async function createComment(req: Request, res: Response): Promise<void> {
  const parsed = createCommentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Datos inválidos",
      details: z.flattenError(parsed.error).fieldErrors,
    });
    return;
  }

  try {
    const doc = await Comment.create({ ...parsed.data, roomId: req.roomId });
    res.status(201).json(toCommentDTO(doc));
  } catch (error) {
    console.error("createComment:", error);
    res.status(500).json({ error: "Error al crear el comentario" });
  }
}

// DELETE /comments (toda la sala)
export async function deleteComments(req: Request, res: Response): Promise<void> {
  try {
    await Comment.deleteMany({ roomId: req.roomId });
    res.sendStatus(204);
  } catch (error) {
    console.error("deleteComments:", error);
    res.status(500).json({ error: "Error al borrar los comentarios" });
  }
}

// DELETE /comments/:id (uno, solo si es de la sala)
export async function deleteComment(req: Request, res: Response): Promise<void> {
  const parsed = objectIdSchema.safeParse(req.params.id);
  if (!parsed.success) {
    res.status(400).json({ error: "id inválido" });
    return;
  }

  try {
    const result = await Comment.deleteOne({ _id: parsed.data, roomId: req.roomId });
    if (result.deletedCount === 0) {
      res.status(404).json({ error: "Comentario no encontrado" });
      return;
    }
    res.sendStatus(204);
  } catch (error) {
    console.error("deleteComment:", error);
    res.status(500).json({ error: "Error al borrar el comentario" });
  }
}
