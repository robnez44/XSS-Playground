import { rateLimit } from "express-rate-limit";

const ONE_MINUTE = 60 * 1000;
const ONE_DAY = 24 * 60 * 60 * 1000;

// Headers estándar RateLimit-* (cuántas quedan y cuándo se reinicia); sin los X-RateLimit-* viejos
const common = { standardHeaders: "draft-8", legacyHeaders: false } as const;

// Todas las rutas de /comments: 100 peticiones por minuto por IP
export const generalLimiter = rateLimit({
  ...common,
  windowMs: ONE_MINUTE,
  limit: 100,
  message: { error: "Demasiadas peticiones, espera un momento" },
});

// POST /comments: ráfaga, 5 por minuto por IP
export const createBurstLimiter = rateLimit({
  ...common,
  windowMs: ONE_MINUTE,
  limit: 5,
  message: { error: "Máximo 5 comentarios por minuto" },
});

// POST /comments: 100 por día por IP
export const createDailyLimiter = rateLimit({
  ...common,
  windowMs: ONE_DAY,
  limit: 100,
  message: { error: "Llegaste al límite diario de comentarios" },
});

// POST /comments: 2000 por día entre todos los visitantes (tope de espacio en la base)
export const createGlobalLimiter = rateLimit({
  ...common,
  windowMs: ONE_DAY,
  limit: 2000,
  keyGenerator: () => "global",
  message: { error: "El playground llegó a su límite diario, vuelve mañana" },
});
