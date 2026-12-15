"use client";

import { ChatProvider, useChat } from "@/app/providers/chat-provider-demo";
import { ChatUI } from "@/components/chat/chat-ui";

/**
 * Two ways to use the chat template:
 *  1. Provider: wrap a subtree in <ChatProvider> and read state with useChat()
 *     anywhere below it (nested components share one conversation) -- used here.
 *  2. Hook: call useChatDemo() directly and pass the result to <ChatUI {...chat} />.
 *
 * The page itself does no viewport handling: the dashboard layout sizes the
 * shell to the visible viewport, and this fills the remaining space.
 */
function ChatDemoContent() {
    const chat = useChat();
    return <ChatUI {...chat} />;
}

export default function ChatDemoPage() {
    return (
        <div className="flex-1 min-h-0 w-full">
            <ChatProvider>
                <ChatDemoContent />
            </ChatProvider>
        </div>
    );
}
