import type { IComment } from "../interfaces/IComment";

export type CommentDTO = {
  id: string;
  author: string;
  catName: string;
  justification: string;
  created_at: Date;
};

export function toCommentDTO(doc: IComment): CommentDTO {
  return {
    id: doc._id.toString(),
    author: doc.author,
    catName: doc.catName,
    justification: doc.justification,
    created_at: doc.created_at,
  };
}
