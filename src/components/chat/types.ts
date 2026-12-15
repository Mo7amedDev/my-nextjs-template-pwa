/**
 * Chat contract shared by the UI and the FastAPI (LangChain) backend.
 * Keep these in sync with the backend's pydantic models:
 *
 *   class Attachment(BaseModel):
 *       url: str; name: str; type: str; size: int | None = None; key: str | None = None
 *   class UserMessage(BaseModel):
 *       text: str = ""; attachments: list[Attachment] = []
 *   class ChatRequest(BaseModel):
 *       thread_id: str            # sent as `threadId`
 *       message: UserMessage
 *       options: dict[str, bool] = {}   # composer toggles, e.g. {"think": true}
 *
 * The backend streams SSE `data: <json>` lines shaped like StreamEvent.
 */

export type Attachment = {
    /** Public URL (Cloudflare R2). */
    url: string;
    name: string;
    /** MIME type, e.g. "image/png". */
    type: string;
    size?: number;
    /** R2 object key. */
    key?: string;
};

export type ChatRole = "user" | "ai";

export type ChatMessage = {
    id: string;
    role: ChatRole;
    content: string;
    attachments: Attachment[];
    /** Model reasoning, streamed via `thinking` events. */
    reasoning?: string;
    status?: "streaming" | "done" | "error";
};

/** Body POSTed to /api/sse-proxy (-> FastAPI). */
export type ChatRequest = {
    threadId: string;
    message: { text: string; attachments: Attachment[] };
    options: Record<string, boolean>;
};

/** Events the backend streams back. `done` is handled by useSSE. */
export type StreamEvent =
    | { type: "text"; content: string }
    | { type: "thinking"; content: string }
    | { type: "attachment"; attachment: Attachment }
    | { type: "error"; message: string }
    | { type: "done" };

/** A file chosen in the composer but not uploaded yet. */
export type PendingFile = {
    id: string;
    file: File;
    /** Object URL for image previews. */
    previewUrl?: string;
};

/** A toggle button in the composer toolbar (e.g. "Think"). */
export type ComposerAction = {
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    description?: string;
};

export const CHAT_LIMITS = {
    maxFiles: 5,
    maxFileSize: 10 * 1024 * 1024,
} as const;

/** Image optimisation applied server-side (sharp) before uploading to R2. */
export type ChatImageOptions = {
    width?: number;
    height?: number;
    /** 1-100 */
    quality?: number;
    format?: "webp" | "jpeg" | "png";
};

/** Defaults: WebP, fit inside 1600px, quality 80. */
export const DEFAULT_IMAGE_OPTIONS: ChatImageOptions = {
    width: 1600,
    height: 1600,
    format: "webp",
    quality: 80,
};

export type ChatConfig = {
    /** Pass `false` to upload images untouched. Merged over DEFAULT_IMAGE_OPTIONS. */
    imageOptions?: ChatImageOptions | false;
    /** R2 folder. */
    uploadFolder?: "uploads" | "demo";
};
