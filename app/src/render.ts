import { colorForAuthor } from "./avatarColor";
import type { CommentDTO } from "./api";
import type { RenderMode } from "./mode";

// Ícono de bote de basura (SVG inline: toma el color del texto con currentColor)
const TRASH_ICON = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>`;

const initialOf = (author: string): string =>
  author.trim().charAt(0).toUpperCase() || "?";

// Modo vulnerable: string de HTML con los datos sin escapar 

const commentHTML = (c: CommentDTO): string => `
  <article class="comment">
    <div class="avatar" style="background:${colorForAuthor(c.author)}">${initialOf(c.author)}</div>
    <div class="content">
      <div class="top">
        <h3 class="name">${c.catName}</h3>
        <span class="author">por <strong>${c.author}</strong></span>
        <time class="time" datetime="${c.created_at}">${new Date(c.created_at).toLocaleString()}</time>
        <button class="delete-btn" type="button" data-id="${c.id}" aria-label="Borrar comentario" title="Borrar comentario">${TRASH_ICON}</button>
      </div>
      <p class="just">${c.justification}</p>
    </div>
  </article>
`;

// Modo seguro: elementos creados con el DOM y datos puestos con textContent

// Crea un elemento con clase y, opcionalmente, texto (siempre como texto, nunca como HTML)
const el = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

const commentElement = (c: CommentDTO): HTMLElement => {
  const avatar = el("div", "avatar", initialOf(c.author));
  avatar.style.background = colorForAuthor(c.author);

  const author = el("span", "author", "por ");
  author.append(el("strong", undefined, c.author));

  const time = el("time", "time", new Date(c.created_at).toLocaleString());
  time.dateTime = c.created_at;

  const deleteBtn = el("button", "delete-btn");
  deleteBtn.type = "button";
  deleteBtn.dataset.id = c.id;
  deleteBtn.ariaLabel = "Borrar comentario";
  deleteBtn.title = "Borrar comentario";
  deleteBtn.innerHTML = TRASH_ICON; 

  const top = el("div", "top");
  top.append(el("h3", "name", c.catName), author, time, deleteBtn);

  const content = el("div", "content");
  content.append(top, el("p", "just", c.justification));

  const article = el("article", "comment");
  article.append(avatar, content);
  return article;
};

// API pública del módulo

// Reemplaza toda la lista (primera página)
export const renderComments = (container: HTMLElement, rows: CommentDTO[], mode: RenderMode): void => {
  if (mode === "safe") {
    container.replaceChildren(...rows.map(commentElement));
  } else {
    container.innerHTML = rows.map(commentHTML).join("");
  }
};
  
// Agrega al final sin volver a interpretar lo que ya estaba (páginas siguientes)
export const appendComments = (container: HTMLElement, rows: CommentDTO[], mode: RenderMode): void => {
  if (mode === "safe") {
    container.append(...rows.map(commentElement));
  } else {
    container.insertAdjacentHTML("beforeend", rows.map(commentHTML).join(""));
  }
};
