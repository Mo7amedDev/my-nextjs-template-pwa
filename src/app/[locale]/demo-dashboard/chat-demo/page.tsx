"use client";

import { useState } from "react";
import { useSSE } from "@/app/hooks/useSSE";
import { useAutoScroll } from "@/app/hooks/useAutoScroll";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, Bot, User, StopCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useChatDemo } from "@/app/hooks/useChatDemo";
import { ChatProvider } from "@/app/providers/chat-provider-demo";

type Message = {
    id: string;
    role: "user" | "ai";
    content: string;
};

type AIData = {
    type: string;
    content: string;
};

export default function ChatDemoPage() {
    const {
        input,
        setInput,
        messages,
        scrollRef,
        isStreaming,
        status,
        abort,
        handleSubmit,
    } = useChatDemo();

    return (
        <ChatProvider>
            <div className="flex flex-col h-[calc(100%-80px)] flex-1   bg-background max-w-7xl w-full   m-3 mx-auto border-x shadow-sm">
                {/* Header */}
                <div className="p-4 border-b flex items-center gap-3 bg-card/50 backdrop-blur-sm sticky top-0 z-10">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Bot className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                        <h1 className="font-bold">AI Assistant Demo</h1>
                        <p className="text-xs text-muted-foreground">Streaming Chat via SSE</p>
                    </div>
                </div>

                {/* Chat Messages */}
                <ScrollArea className="overflow-y-auto flex-1" ref={scrollRef}>
                    <div
                        className=" overflow-y-hidden h-full p-4 space-y-6"
                    >
                        {messages.length === 0 && (
                            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50">
                                <Bot className="w-12 h-12" />
                                <p>Start a conversation to test SSE streaming.</p>
                            </div>
                        )}

                        {messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={cn(
                                    "flex gap-3",
                                    msg.role === "user" ? "flex-row-reverse" : "flex-row"
                                )}
                            >
                                <div className={cn(
                                    "w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm",
                                    msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"
                                )}>
                                    {msg.role === "user" ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                                </div>
                                <div className={cn(
                                    "max-w-[80%] rounded-2xl px-4 py-2 shadow-sm",
                                    msg.role === "user"
                                        ? "bg-primary text-primary-foreground rounded-tr-none"
                                        : "bg-card border rounded-tl-none"
                                )}>
                                    <p className="text-sm whitespace-pre-wrap leading-relaxed">
                                        {msg.content}
                                        {msg.role === "ai" && msg.content === "" && isStreaming && (
                                            <span className="inline-block w-1 h-4 ml-1 bg-primary animate-pulse align-middle" />
                                        )}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                </ScrollArea>

                {/* Input Area */}
                <div className="p-4 border-t bg-card/50 backdrop-blur-sm">
                    <form onSubmit={handleSubmit} className="relative flex gap-2">
                        <Input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Type your message..."
                            className="pr-12 h-12 rounded-xl"
                            disabled={isStreaming}
                        />
                        <div className="absolute right-2 top-1/2 -translate-y-1/2">
                            {isStreaming ? (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={abort}
                                    className="text-destructive hover:bg-destructive/10"
                                >
                                    <StopCircle className="w-5 h-5" />
                                </Button>
                            ) : (
                                <Button
                                    type="submit"
                                    size="icon"
                                    disabled={!input.trim()}
                                    className="rounded-lg"
                                >
                                    <Send className="w-5 h-5" />
                                </Button>
                            )}
                        </div>
                    </form>
                    <div className="mt-2 flex items-center justify-between">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">
                            Powered by SSE Proxy
                        </p>
                        {isStreaming && (
                            <div className="flex items-center gap-1.5">
                                <Loader2 className="w-3 h-3 animate-spin text-primary" />
                                <span className="text-[10px] font-medium text-primary animate-pulse">AI is typing...</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </ChatProvider>

    );
}
