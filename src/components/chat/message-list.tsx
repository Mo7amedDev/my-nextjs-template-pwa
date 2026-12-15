import type { RefObject } from "react";
import { Bot } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { ChatMessage } from "./types";
import { MessageItem } from "./message-item";

type MessageListProps = {
    messages: ChatMessage[];
    scrollRef: RefObject<HTMLDivElement | null>;
    emptyState?: React.ReactNode;
};

/** The only scrolling region of the chat. */
export function MessageList({ messages, scrollRef, emptyState }: MessageListProps) {
    return (
        <ScrollArea className="flex-1 min-h-0 w-full" ref={scrollRef}>
            <div className="min-h-full p-4 space-y-6">
                {messages.length === 0
                    ? emptyState ?? (
                        <div className="flex h-full min-h-48 flex-col items-center justify-center space-y-4 text-center opacity-50">
                            <Bot className="size-12" />
                            <p>Start a conversation to test SSE streaming.</p>
                        </div>
                    )
                    : messages.map((m) => <MessageItem key={m.id} message={m} />)}
            </div>
        </ScrollArea>
    );
}
