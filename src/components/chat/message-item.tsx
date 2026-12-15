import { Bot, User, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "./types";
import { MessageAttachments } from "./message-attachments";

/** One message bubble (user or AI) with attachments and optional reasoning. */
export function MessageItem({ message }: { message: ChatMessage }) {
    const isUser = message.role === "user";
    const isStreaming = message.status === "streaming";
    const waiting = !isUser && isStreaming && !message.content && !message.reasoning && message.attachments.length === 0;

    return (
        <div className={cn("flex gap-3", isUser ? "flex-row-reverse" : "flex-row")}>
            <div className={cn(
                "size-8 rounded-full flex items-center justify-center shrink-0 shadow-sm",
                isUser ? "bg-primary text-primary-foreground" : "bg-muted"
            )}>
                {isUser ? <User className="size-5" /> : <Bot className="size-5" />}
            </div>

            <div className={cn("flex min-w-0 max-w-[85%] flex-col gap-2 sm:max-w-[80%]", isUser && "items-end")}>
                {message.reasoning && (
                    <details className="group w-full rounded-xl border bg-muted/40 px-3 py-2 text-xs text-muted-foreground" open={isStreaming && !message.content}>
                        <summary className="flex cursor-pointer list-none items-center gap-1 font-medium">
                            <ChevronRight className="size-3.5 transition-transform group-open:rotate-90" />
                            {isStreaming && !message.content ? "Thinking…" : "Thought process"}
                        </summary>
                        <p className="mt-2 whitespace-pre-wrap leading-relaxed">{message.reasoning}</p>
                    </details>
                )}

                {(message.content || waiting || message.attachments.length > 0) && (
                    <div className={cn(
                        "flex min-w-0 flex-col gap-2 rounded-2xl px-4 py-2 shadow-sm",
                        isUser ? "bg-primary text-primary-foreground rounded-tr-none" : "bg-card border rounded-tl-none",
                        message.status === "error" && "border-destructive/50"
                    )}>
                        <MessageAttachments attachments={message.attachments} />
                        {(message.content || waiting) && (
                            <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
                                {message.content}
                                {isStreaming && (
                                    <span className="ml-1 inline-block h-4 w-1 animate-pulse bg-primary align-middle" />
                                )}
                            </p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
