# AI chat UI (`src/components/chat/`)

Fills its parent and does no viewport math, so put it in a `flex-1 min-h-0` container inside the dashboard shell.

```tsx
// Provider style (nested components share one conversation via useChat())
<ChatProvider config={{ imageOptions: { format: "webp", width: 1600, height: 1600, quality: 80 } }}>
  <ChatUI {...useChat()} />   // inside a child component
</ChatProvider>

// Hook style
const chat = useChatDemo(config);
<ChatUI {...chat} />
```

Reference: `src/app/[locale]/demo-dashboard/chat-demo/page.tsx`.

## Pieces (swap or edit independently)
`chat-ui.tsx` (assembly + props `actions`, `enableAttachments`, `enableAudio`, `header`, `emptyState`, `composerFooter`),
`chat-header.tsx`, `message-list.tsx`, `message-item.tsx`, `message-attachments.tsx`,
`composer/{chat-composer,pending-attachments,recording-bar,action-toggle}.tsx`.

- Add a toolbar toggle (e.g. "Search web"): add `{ id, label, icon }` to the `actions` prop (see `DEFAULT_COMPOSER_ACTIONS`).
  Its on/off state is sent to the backend as `options[id]`.
- Config (`ChatConfig` in `types.ts`): `imageOptions` (default WebP, fit 1600px, q80; `false` = upload untouched;
  GIF/SVG are never re-encoded), `uploadFolder`. Limits: `CHAT_LIMITS` (5 files, 10 MB each).
- Attachments upload via `uploadFilesAction` when the user sends; the message stores R2 URLs.

## Backend contract (FastAPI/LangChain) — keep both sides in sync
`types.ts` is the source of truth. Request POSTed to `/api/sse-proxy` (proxied to `${FASTAPI_BASE_URL}/chat/sse-demo`
with `Bearer ${AUTHORIZE_API_KEY}`; change the path in `src/app/api/sse-proxy/route.ts`):

```
{ threadId: string, message: { text: string, attachments: Attachment[] }, options: Record<string, boolean> }
Attachment = { url, name, type, size?, key? }
```
Server-sent events (`data: <json>`): `{type:"text",content}`, `{type:"thinking",content}`,
`{type:"attachment",attachment}`, `{type:"error",message}`, `{type:"done"}`.
If you change a field, change `types.ts`, `useChatDemo.ts` and the backend models together.

## Mobile keyboard
Handled once at the shell (`ViewportSync` + `.app-viewport-height`, `interactiveWidget: 'resizes-content'`).
Do not add `position: fixed`/`100vh` inside the chat.
