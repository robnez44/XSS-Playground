import express, { type ErrorRequestHandler } from "express";
import cors from "cors";
import commentRoutes from "./routes/comment.router";
import { generalLimiter } from "./middlewares/rateLimit";

const app = express();

// En Render hay 3 proxies delante (Cloudflare, balanceador y proxy interno); medido con X-Forwarded-For.
// La IP real del cliente es la tercera desde la derecha. Si Render cambia su infraestructura, volver a medir.
app.set("trust proxy", 3);

app.use(cors({
  // Si falta la variable, solo se permite el frontend local (falla cerrado, nunca "*")
  origin: process.env.FRONTEND_ORIGIN ?? "http://localhost:5173",
  methods: ["GET", "POST", "DELETE"],
  allowedHeaders: ["Content-Type", "X-Room-Id"],
}));

app.use(express.json({ limit: "10kb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

// TEMPORAL: verificar trust proxy en Render. Borrar después de comprobarlo.
app.get("/debug/ip", (req, res) => {
  res.json({
    ip: req.ip,
    ips: req.ips,
    forwardedFor: req.get("X-Forwarded-For") ?? null,
  });
});

app.use("/comments", generalLimiter, commentRoutes);

const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const status: number = err.status ?? err.statusCode ?? 500;
  if (status >= 500) console.error(err);

  const message =
    status === 413 ? "Message is too large"
    : status < 500 ? "Invalid request"
    : "Internal server error";

  res.status(status).json({ error: message });
};
app.use(errorHandler);

export default app;
