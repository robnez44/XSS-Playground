import { isAxiosError } from 'axios';
import {
  getComments,
  createComment,
  deleteComment,
  deleteAllComments,
} from './api';
import { getMode, setMode, type RenderMode } from './mode';
import { renderComments, appendComments } from './render';
import { renderPayloads, PAYLOAD_COUNTS } from './payloads';
import { setupTabs } from './tabs';
import { describeError } from './errors';
import { handleResetParam } from './room';

// Lo primero de todo: si la URL trae ?reset, cambiar de sala antes de pedir comentarios
handleResetParam();

// Se lee una sola vez al cargar: cambiar de modo recarga la página
const mode: RenderMode = getMode();

const commentsEl = document.getElementById("comments") as HTMLElement;
const form = document.getElementById("form") as HTMLFormElement;
const submitBtn = document.getElementById("submitBtn") as HTMLButtonElement;
const loadMoreBtn = document.getElementById("loadMoreBtn") as HTMLButtonElement;
const deleteAllBtn = document.getElementById("deleteAllBtn") as HTMLButtonElement;
const formMessage = document.getElementById("formMessage") as HTMLElement;
const listMessage = document.getElementById("listMessage") as HTMLElement;

// Mensajes en la página

type MessageKind = "info" | "error";

// Muestra un mensaje (siempre como texto) o lo oculta si text es null
const showMessage = (el: HTMLElement, text: string | null, kind: MessageKind = "info"): void => {
  if (text === null) {
    el.hidden = true;
    el.textContent = "";
    return;
  }
  el.textContent = text;
  el.dataset.kind = kind;
  el.hidden = false;
};

const WAKING_UP_TEXT =
  "Starting the server, this may take a few seconds…";

// Ejecuta onSlow si la operación tarda más de ms; devuelve la función para cancelarlo
const whenSlow = (onSlow: () => void, ms = 3000): (() => void) => {
  const timer = setTimeout(onSlow, ms);
  return () => clearTimeout(timer);
};

// Lista

// Cursor de la siguiente página; null = no hay más
let nextCursor: string | null = null;

const updateLoadMore = (): void => {
  loadMoreBtn.hidden = nextCursor === null;
};

const updateEmptyState = (): void => {
  const empty = commentsEl.children.length === 0 && nextCursor === null;
  showMessage(listMessage, empty ? "There are no suggestions in your room yet. Try one of the payloads." : null);
};

const refresh = async (): Promise<void> => {
  const cancelSlow = whenSlow(() => showMessage(listMessage, WAKING_UP_TEXT));

  try {
    const page = await getComments();
    renderComments(commentsEl, page.comments, mode);
    nextCursor = page.nextCursor;
    updateLoadMore();
    updateEmptyState();
  } catch (e) {
    showMessage(listMessage, describeError(e, "Couldn't load the comments."), "error");
  } finally {
    cancelSlow();
  }
};

const loadMore = async (): Promise<void> => {
  if (nextCursor === null) return;
  loadMoreBtn.disabled = true;
  showMessage(listMessage, null);

  try {
    const page = await getComments(nextCursor);
    appendComments(commentsEl, page.comments, mode);
    nextCursor = page.nextCursor;
    updateLoadMore();
  } catch (e) {
    showMessage(listMessage, describeError(e, "Couldn't load more comments."), "error");
  } finally {
    loadMoreBtn.disabled = false;
  }
};

// Formulario

const onSubmit = async (ev: SubmitEvent): Promise<void> => {
  ev.preventDefault();

  const author = (document.getElementById("author") as HTMLInputElement).value.trim();
  const catName = (document.getElementById("catName") as HTMLInputElement).value.trim();
  const justification = (document.getElementById("justification") as HTMLTextAreaElement).value.trim();

  if (!author || !catName || !justification) {
    showMessage(formMessage, "Fill in all three fields (blank spaces don't count).", "error");
    return;
  }

  submitBtn.disabled = true;
  showMessage(formMessage, null);
  const cancelSlow = whenSlow(() => showMessage(formMessage, WAKING_UP_TEXT));

  try {
    await createComment({ author, catName, justification });
    form.reset();
    showMessage(formMessage, null);
    await refresh();
  } catch (e) {
    showMessage(formMessage, describeError(e, "Couldn't submit your suggestion."), "error");
  } finally {
    cancelSlow();
    submitBtn.disabled = false;
  }
};

// Borrar

// Un solo listener en la lista para todos los botones de borrar, incluidos los que se agreguen después
const onCommentsClick = async (ev: MouseEvent): Promise<void> => {
  const btn = (ev.target as HTMLElement).closest<HTMLButtonElement>("button.delete-btn");
  const id = btn?.dataset.id;
  if (!btn || !id) return;

  btn.disabled = true;
  try {
    await deleteComment(id);
    btn.closest("article")?.remove();
    updateEmptyState();
  } catch (e) {
    // 404: ya no existía (lo borró el TTL u otra pestaña); el resultado es el mismo
    if (isAxiosError(e) && e.response?.status === 404) {
      btn.closest("article")?.remove();
      updateEmptyState();
      return;
    }
    btn.disabled = false;
    showMessage(listMessage, describeError(e, "Couldn't delete the comment."), "error");
  }
};

const onDeleteAll = async (): Promise<void> => {
  if (!confirm("Delete all your comments? This can't be undone.")) return;

  deleteAllBtn.disabled = true;
  try {
    await deleteAllComments();
    await refresh();
  } catch (e) {
    showMessage(listMessage, describeError(e, "Couldn't delete the comments."), "error");
  } finally {
    deleteAllBtn.disabled = false;
  }
};

// Interruptor de modo 
// Marcado = seguro; refleja el modo actual y recarga al cambiar
const modeToggle = document.getElementById("modeToggle") as HTMLInputElement;
modeToggle.checked = mode === "safe";
modeToggle.addEventListener("change", () => {
  setMode(modeToggle.checked ? "safe" : "vulnerable");
}); 

form.addEventListener("submit", onSubmit);
loadMoreBtn.addEventListener("click", loadMore);
commentsEl.addEventListener("click", onCommentsClick);
deleteAllBtn.addEventListener("click", onDeleteAll);
renderPayloads(
  document.getElementById("payloadList") as HTMLElement,
  document.getElementById("advancedPayloadList") as HTMLElement,
);
(document.getElementById("countBasic") as HTMLElement).textContent = String(PAYLOAD_COUNTS.basic);
(document.getElementById("countAdvanced") as HTMLElement).textContent = String(PAYLOAD_COUNTS.advanced);
setupTabs(document.getElementById("payloadTabs") as HTMLElement);
refresh();
