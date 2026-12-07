declare global {
  namespace Express {
    interface Request {
      // Lo asigna el middleware requireRoom después de validar el header X-Room-Id
      roomId: string;
    }
  }
}

export {};
