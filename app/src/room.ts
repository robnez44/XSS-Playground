const ROOM_KEY = "xss-playground:roomId";

// Devuelve la sala del visitante; si no tiene, crea una y la guarda
export function getRoomId(): string {
  let roomId = localStorage.getItem(ROOM_KEY);
  if (!roomId) {
    roomId = crypto.randomUUID();
    localStorage.setItem(ROOM_KEY, roomId);
  }
  return roomId;
}

// Olvida la sala actual: la próxima llamada a getRoomId() crea una nueva y vacía
export function resetRoom(): void {
  localStorage.removeItem(ROOM_KEY);
}
