"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useSSE } from "@/app/hooks/useSSE";
import { useAutoScroll } from "@/app/hooks/useAutoScroll";
import { uploadFilesAction } from "@/actions/filesHandlerAction";
import {
    CHAT_LIMITS,
    DEFAULT_IMAGE_OPTIONS,
    type ChatConfig,
    type Attachment,
    type ChatMessage,
    type ChatRequest,
    type PendingFile,
    type StreamEvent,
} from "@/components/chat/types";
import { formatBytes } from "@/components/chat/utils";

const SSE_URL = "/api/sse-proxy";
const uid = () => crypto.randomUUID();

/** Update the last AI message (the one currently streaming). */
function patchLastAi(prev: ChatMessage[], patch: (m: ChatMessage) => ChatMessage): ChatMessage[] {
    const last = prev[prev.length - 1];
    if (!last || last.role !== "ai") return prev;
    return [...prev.slice(0, -1), patch(last)];
}

// Animated/vector formats would be flattened by re-encoding, so keep them as-is.
const SKIP_OPTIMIZE = new Set(["image/gif", "image/svg+xml"]);

export function useChatDemo(config: ChatConfig = {}) {
    const { imageOptions, uploadFolder = "demo" } = config;
    const configRef = useRef({ imageOptions, uploadFolder });
    configRef.current = { imageOptions, uploadFolder };

    const [input, setInput] = useState("");
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [files, setFiles] = useState<PendingFile[]>([]);
    const [options, setOptions] = useState<Record<string, boolean>>({});
    const [isUploading, setIsUploading] = useState(false);
    const threadIdRef = useRef<string>("");
    const filesRef = useRef<PendingFile[]>([]);
    filesRef.current = files;

    const scrollRef = useAutoScroll([messages]);

    useEffect(() => {
        threadIdRef.current = uid();
        // Release object URLs on unmount.
        return () => filesRef.current.forEach((f) => f.previewUrl && URL.revokeObjectURL(f.previewUrl));
    }, []);

    const { start, abort, status, isStreaming } = useSSE<StreamEvent>(SSE_URL, {
        onStart: () => {
            setMessages((prev) => [...prev, { id: uid(), role: "ai", content: "", attachments: [], status: "streaming" }]);
        },
        onMessage: (event) => {
            switch (event.type) {
                case "text":
                    setMessages((p) => patchLastAi(p, (m) => ({ ...m, content: m.content + event.content })));
                    break;
                case "thinking":
                    setMessages((p) => patchLastAi(p, (m) => ({ ...m, reasoning: (m.reasoning ?? "") + event.content })));
                    break;
                case "attachment":
                    setMessages((p) => patchLastAi(p, (m) => ({ ...m, attachments: [...m.attachments, event.attachment] })));
                    break;
                case "error":
                    toast.error(event.message);
                    setMessages((p) => patchLastAi(p, (m) => ({ ...m, status: "error" })));
                    break;
            }
        },
        onFinish: () => setMessages((p) => patchLastAi(p, (m) => (m.status === "error" ? m : { ...m, status: "done" }))),
        onAbort: () => setMessages((p) => patchLastAi(p, (m) => ({ ...m, status: "done" }))),
        onError: (error) => {
            console.error("Chat SSE Error:", error);
            toast.error("The assistant could not respond. Please try again.");
            setMessages((p) => patchLastAi(p, (m) => ({ ...m, status: "error" })));
        },
    });

    const addFiles = useCallback((incoming: File[]) => {
        if (!incoming.length) return;
        setFiles((prev) => {
            const next = [...prev];
            for (const file of incoming) {
                if (next.length >= CHAT_LIMITS.maxFiles) {
                    toast.error(`You can attach up to ${CHAT_LIMITS.maxFiles} files.`);
                    break;
                }
                if (file.size > CHAT_LIMITS.maxFileSize) {
                    toast.error(`${file.name} is larger than ${formatBytes(CHAT_LIMITS.maxFileSize)}.`);
                    continue;
                }
                next.push({
                    id: uid(),
                    file,
                    previewUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
                });
            }
            return next;
        });
    }, []);

    const removeFile = useCallback((id: string) => {
        setFiles((prev) => {
            const target = prev.find((f) => f.id === id);
            if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
            return prev.filter((f) => f.id !== id);
        });
    }, []);

    const toggleOption = useCallback((id: string) => setOptions((o) => ({ ...o, [id]: !o[id] })), []);

    /** Upload queued files to R2 (images optimised by default) and return their public descriptors. */
    const uploadPending = async (pending: PendingFile[]): Promise<Attachment[]> => {
        if (!pending.length) return [];
        const { imageOptions: custom, uploadFolder: folderName } = configRef.current;
        const optimise = custom === false ? undefined : { ...DEFAULT_IMAGE_OPTIONS, ...custom };

        const shouldOptimise = (f: File) => !!optimise && f.type.startsWith("image/") && !SKIP_OPTIMIZE.has(f.type);
        const groups = [
            { files: pending.filter((p) => shouldOptimise(p.file)), imageOptions: optimise },
            { files: pending.filter((p) => !shouldOptimise(p.file)), imageOptions: undefined },
        ].filter((g) => g.files.length);

        const uploaded = new Map<File, Attachment>();
        await Promise.all(groups.map(async (g) => {
            const result = await uploadFilesAction({ files: g.files.map((p) => p.file), folderName, imageOptions: g.imageOptions });
            if (!result.success || !result.files) throw new Error(result.error ?? "Upload failed");
            result.files.forEach((f, i) => uploaded.set(g.files[i]!.file, {
                url: f.url, name: f.name, type: f.type ?? "application/octet-stream", size: f.size, key: f.key,
            }));
        }));
        return pending.map((p) => uploaded.get(p.file)!);
    };

    const submit = async () => {
        const text = input.trim();
        if ((!text && files.length === 0) || isStreaming || isUploading) return;

        const pending = files;
        let attachments: Attachment[] = [];
        if (pending.length) {
            setIsUploading(true);
            try {
                attachments = await uploadPending(pending);
            } catch (err) {
                // Keep the draft so the user can retry.
                toast.error(err instanceof Error ? err.message : "Upload failed");
                return;
            } finally {
                setIsUploading(false);
            }
        }

        setMessages((prev) => [...prev, { id: uid(), role: "user", content: text, attachments, status: "done" }]);
        pending.forEach((f) => f.previewUrl && URL.revokeObjectURL(f.previewUrl));
        setFiles([]);
        setInput("");

        const body: ChatRequest = {
            threadId: threadIdRef.current,
            message: { text, attachments },
            options,
        };
        start(body);
    };

    const handleSubmit = (e?: { preventDefault?: () => void }) => {
        e?.preventDefault?.();
        void submit();
    };

    return {
        input, setInput,
        messages,
        files, addFiles, removeFile,
        options, toggleOption,
        scrollRef,
        isStreaming, isUploading,
        status,
        abort,
        handleSubmit,
    };
}

export type UseChatDemoReturn = ReturnType<typeof useChatDemo>;
