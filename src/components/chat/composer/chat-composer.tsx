"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Loader2, Mic, Paperclip, Square } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAudioRecorder } from "@/app/hooks/useAudioRecorder";
import type { ComposerAction, PendingFile } from "../types";
import { PendingAttachments } from "./pending-attachments";
import { RecordingBar } from "./recording-bar";
import { ActionToggle } from "./action-toggle";

export type ChatComposerProps = {
    input: string;
    setInput: (v: string) => void;
    files: PendingFile[];
    addFiles: (files: File[]) => void;
    removeFile: (id: string) => void;
    onSubmit: () => void;
    onStop: () => void;
    isStreaming: boolean;
    isUploading: boolean;
    actions?: ComposerAction[];
    options: Record<string, boolean>;
    toggleOption: (id: string) => void;
    placeholder?: string;
    /** Hide parts you don't need in a given app. */
    enableAttachments?: boolean;
    enableAudio?: boolean;
    accept?: string;
    footer?: React.ReactNode;
};

/**
 * Message composer: auto-growing textarea, file picker / paste / drag & drop,
 * voice recording, toggle actions and send/stop. Enter sends, Shift+Enter = newline.
 */
export function ChatComposer({
    input, setInput, files, addFiles, removeFile, onSubmit, onStop,
    isStreaming, isUploading, actions = [], options, toggleOption,
    placeholder = "Message the assistant…", enableAttachments = true, enableAudio = true,
    accept, footer,
}: ChatComposerProps) {
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [dragging, setDragging] = useState(false);

    const recorder = useAudioRecorder({
        onComplete: (file) => addFiles([file]),
        onError: (msg) => toast.error(msg),
    });

    // Auto-grow up to ~6 lines.
    useEffect(() => {
        const el = textareaRef.current;
        if (!el) return;
        el.style.height = "auto";
        el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
    }, [input]);

    const busy = isStreaming || isUploading;
    const canSend = !busy && (input.trim().length > 0 || files.length > 0);

    const send = () => {
        if (canSend) onSubmit();
    };

    return (
        <div className="shrink-0 border-t bg-card/50 p-3 backdrop-blur-sm sm:p-4">
            <div
                onDragOver={(e) => { if (enableAttachments && e.dataTransfer.types.includes("Files")) { e.preventDefault(); setDragging(true); } }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                    if (!enableAttachments) return;
                    e.preventDefault();
                    setDragging(false);
                    addFiles(Array.from(e.dataTransfer.files));
                }}
                className={cn(
                    "relative rounded-2xl border bg-background shadow-xs transition-[box-shadow,border-color]",
                    "focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/30",
                    dragging && "border-primary ring-[3px] ring-primary/30"
                )}
            >
                {dragging && (
                    <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-background/80 text-sm font-medium text-primary">
                        Drop files to attach
                    </div>
                )}

                <PendingAttachments files={files} onRemove={removeFile} disabled={busy} />

                {recorder.isRecording ? (
                    <RecordingBar seconds={recorder.seconds} onCancel={recorder.cancel} onConfirm={recorder.stop} />
                ) : (
                    <>
                        <textarea
                            ref={textareaRef}
                            rows={1}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => {
                                // Don't send while an IME composition is active.
                                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                                    e.preventDefault();
                                    send();
                                }
                            }}
                            onPaste={(e) => {
                                if (!enableAttachments) return;
                                const pasted = Array.from(e.clipboardData.files);
                                if (pasted.length) { e.preventDefault(); addFiles(pasted); }
                            }}
                            placeholder={placeholder}
                            disabled={isUploading}
                            enterKeyHint="send"
                            className="block max-h-40 w-full resize-none bg-transparent px-4 pt-3 pb-1 text-base outline-none placeholder:text-muted-foreground disabled:opacity-60 md:text-sm"
                        />

                        <div className="flex items-center gap-1.5 px-2 pb-2">
                            {enableAttachments && (
                                <>
                                    <input ref={fileInputRef} type="file" multiple hidden accept={accept}
                                        onChange={(e) => { addFiles(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
                                    <Button type="button" variant="ghost" size="icon" className="size-8 rounded-full text-muted-foreground"
                                        onClick={() => fileInputRef.current?.click()} disabled={busy} aria-label="Attach files">
                                        <Paperclip className="size-4" />
                                    </Button>
                                </>
                            )}
                            {enableAudio && (
                                <Button type="button" variant="ghost" size="icon" className="size-8 rounded-full text-muted-foreground"
                                    onClick={recorder.start} disabled={busy} aria-label="Record audio">
                                    <Mic className="size-4" />
                                </Button>
                            )}
                            {actions.map((a) => (
                                <ActionToggle key={a.id} action={a} active={!!options[a.id]} onToggle={() => toggleOption(a.id)} disabled={busy} />
                            ))}

                            <div className="ml-auto">
                                {isStreaming ? (
                                    <Button type="button" size="icon" variant="secondary" className="size-8 rounded-full" onClick={onStop} aria-label="Stop generating">
                                        <Square className="size-3.5 fill-current" />
                                    </Button>
                                ) : (
                                    <Button type="button" size="icon" className="size-8 rounded-full" onClick={send} disabled={!canSend} aria-label="Send message">
                                        {isUploading ? <Loader2 className="size-4 animate-spin" /> : <ArrowUp className="size-4" />}
                                    </Button>
                                )}
                            </div>
                        </div>
                    </>
                )}
            </div>
            {footer}
        </div>
    );
}
