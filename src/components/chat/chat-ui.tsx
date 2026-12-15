"use client";

import { Brain } from "lucide-react";
import type { UseChatDemoReturn } from "@/app/hooks/useChatDemo";
import { cn } from "@/lib/utils";
import { ChatHeader } from "./chat-header";
import { MessageList } from "./message-list";
import { ChatComposer } from "./composer/chat-composer";
import type { ComposerAction } from "./types";

/** Default toolbar toggles. Pass your own `actions` to add/remove (e.g. "Search web"). */
export const DEFAULT_COMPOSER_ACTIONS: ComposerAction[] = [
    { id: "think", label: "Think", icon: Brain, description: "Let the model reason before answering" },
];

type ChatUIProps = UseChatDemoReturn & {
    title?: string;
    subtitle?: string;
    className?: string;
    actions?: ComposerAction[];
    enableAttachments?: boolean;
    enableAudio?: boolean;
    /** Replace any section with your own. */
    header?: React.ReactNode;
    emptyState?: React.ReactNode;
    composerFooter?: React.ReactNode;
};

/**
 * Chat shell: header, scrollable message list, composer. It fills its parent
 * (needs a definite height, e.g. `flex-1 min-h-0`) and does no viewport math.
 * Each section lives in its own file in this folder so it can be swapped.
 */
export function ChatUI({
    title = "AI Assistant Demo",
    subtitle = "Streaming Chat via SSE",
    className,
    actions = DEFAULT_COMPOSER_ACTIONS,
    enableAttachments,
    enableAudio,
    header,
    emptyState,
    composerFooter,
    ...chat
}: ChatUIProps) {
    return (
        <div className={cn("mx-auto flex h-full min-h-0 w-full max-w-4xl flex-col overflow-hidden bg-background md:border-x md:shadow-sm", className)}>
            {header ?? <ChatHeader title={title} subtitle={subtitle} />}
            <MessageList messages={chat.messages} scrollRef={chat.scrollRef} emptyState={emptyState} />
            <ChatComposer
                input={chat.input}
                setInput={chat.setInput}
                files={chat.files}
                addFiles={chat.addFiles}
                removeFile={chat.removeFile}
                onSubmit={() => chat.handleSubmit()}
                onStop={chat.abort}
                isStreaming={chat.isStreaming}
                isUploading={chat.isUploading}
                actions={actions}
                options={chat.options}
                toggleOption={chat.toggleOption}
                enableAttachments={enableAttachments}
                enableAudio={enableAudio}
                footer={composerFooter}
            />
        </div>
    );
}
