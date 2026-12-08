import { Router } from "express";
import { requireRoom } from "../middlewares/requireRoom";
import {
  createComment,
  deleteComment,
  deleteComments,
  getComments,
} from "../controllers/commentController";

const router = Router();

// Todas las rutas de comentarios exigen un X-Room-Id válido
router.use(requireRoom);

router.get("/", getComments);
router.post("/", createComment);
router.delete("/", deleteComments);
router.delete("/:id", deleteComment);

export default router;
