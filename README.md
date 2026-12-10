# XSS Playground

A deliberately vulnerable comment page for learning Cross-Site Scripting (XSS) in a safe, isolated sandbox. Paste a payload, watch it run, then flip a switch and watch the same payload become harmless text.

**Live demo:** https://xss-playground.onrender.com

## What it is

The page is a small blog post asking visitors to suggest a name for my cat. Its comment section renders user input with `innerHTML` and no escaping, so any HTML or JavaScript you submit runs in your browser.

- **Vulnerable mode** (default): comments are rendered with `innerHTML`.
- **Safe mode**: the same comments are built with DOM nodes and `textContent`, so payloads show up as plain text.
- **Payload panel**: basic payloads, from `<b>bold</b>` to reading `localStorage`, plus advanced ones such as a fake "session expired" login form and a silent listener that copies every form submission.

The project tells a full story: **the bug** (vulnerable mode), **the fix** (safe mode) and **a mitigation** (a Content Security Policy that lets payloads run but makes it much harder for them to send data out).

## Safe by design

Every visitor gets a private room: nobody else sees your payloads, there is no sign-up, and everything is deleted after 7 days. The API validates every request, limits how fast comments can be posted and keeps the database from growing without bounds.

The full reasoning behind these decisions is in [THREAT-MODEL.md](THREAT-MODEL.md).

## Architecture

```mermaid
flowchart LR
    B[Browser] -->|HTML, CSS, JS| S[Static site<br/>Render CDN]
    B -->|REST + X-Room-Id header| A[API<br/>Express on Render]
    A --> M[(MongoDB Atlas)]
```

| Part | Stack |
|---|---|
| Frontend | TypeScript (no framework), Vite |
| API | Node.js, Express, Mongoose, zod |
| Database | MongoDB Atlas |
| Hosting | Render |

## API

Every `/comments` route requires an `X-Room-Id` header containing a UUID v4.

| Method | Route | Description |
|---|---|---|
| `GET` | `/comments?before=<id>` | 20 comments, newest first. Cursor pagination on `_id`; the response includes `nextCursor` |
| `POST` | `/comments` | Create a comment: `{ author, catName, justification }` |
| `DELETE` | `/comments` | Delete every comment in the room |
| `DELETE` | `/comments/:id` | Delete one comment, only if it belongs to the room |
| `GET` | `/health` | Health check |

## Running locally

Requirements: Node 24 and a MongoDB connection string (Atlas or local).

```bash
# API
cd API
cp .env.example .env     # set DATABASE_URL
npm install
npm run dev              # http://localhost:3000

# Frontend, in a second terminal
cd app
npm install
npm run dev              # http://localhost:5173
```

## Author

Roberto ([@robnez44](https://github.com/robnez44))
