import axios from "axios";
import { getRoomId } from "./room";

export type CommentDTO = {
  id: string;
  author: string;
  catName: string;
  justification: string;
  created_at: string;
};

export type CommentsPage = {
  comments: CommentDTO[];
  nextCursor: string | null;
};

export type CreatePayload = Pick<CommentDTO, "author" | "catName" | "justification">;

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Cada petición lleva la sala del visitante
api.interceptors.request.use((config) => {
  config.headers.set("X-Room-Id", getRoomId());
  return config;
});

export async function getComments(before?: string): Promise<CommentsPage> {
  const { data } = await api.get<CommentsPage>("/comments", {
    params: before ? { before } : {},
  });
  return data;
}

export async function createComment(payload: CreatePayload): Promise<CommentDTO> {
  const { data } = await api.post<CommentDTO>("/comments", payload);
  return data;
}

export async function deleteComment(id: string): Promise<void> {
  await api.delete(`/comments/${encodeURIComponent(id)}`);
}

export async function deleteAllComments(): Promise<void> {
  await api.delete("/comments");
}
