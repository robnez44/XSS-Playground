import { z } from "zod";

export const roomIdSchema = z.uuidv4();

export const objectIdSchema = z.string().regex(/^[a-f0-9]{24}$/i);

// Body de POST /comments
export const createCommentSchema = z.object({
  author: z.string().trim().min(1).max(50),
  catName: z.string().trim().min(1).max(50),
  justification: z.string().trim().min(1).max(5000),
});

// Query de GET /comments: cursor opcional para "cargar más"
export const listCommentsQuerySchema = z.object({
  before: objectIdSchema.optional(),
});

export type CreateCommentInput = z.infer<typeof createCommentSchema>;
