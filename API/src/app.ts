import express, { type ErrorRequestHandler } from "express";
import cors from "cors";
import commentRoutes from "./routes/comment.router";
import { generalLimiter } from "./middlewares/rateLimit";

const app = express();

app.set("trust proxy", 1);

app.use(cors({
  // Si falta la variable, solo se permite el frontend local (falla cerrado, nunca "*")
  origin: process.env.FRONTEND_ORIGIN ?? "http://localhost:5173",
  methods: ["GET", "POST", "DELETE"],
  allowedHeaders: ["Content-Type", "X-Room-Id"],
}));

app.use(express.json({ limit: "10kb" }));

app.use("/comments", generalLimiter, commentRoutes);

// Errores no manejados (JSON mal formado, body muy grande...): responder JSON sin stack trace
const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const status: number = err.status ?? err.statusCode ?? 500;
  if (status >= 500) console.error(err);

  const message =
    status === 413 ? "El mensaje es demasiado grande"
    : status < 500 ? "Petición inválida"
    : "Error interno del servidor";

  res.status(status).json({ error: message });
};
app.use(errorHandler);

export default app;
