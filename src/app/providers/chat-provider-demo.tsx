import React, { createContext, useContext, ReactNode } from "react";
import { useChatDemo, UseChatDemoReturn } from "../hooks/useChatDemo";

// Create the ChatContext
const ChatContext = createContext<UseChatDemoReturn | null>(null);

// Create the ChatProvider component
export function ChatProvider({ children }: { children: ReactNode }) {
    const chat = useChatDemo(); // Use the hook internally

    return <ChatContext.Provider value={chat}>{children}</ChatContext.Provider>;
}

// Create a custom hook to access the chat context
export function useChat() {
    const context = useContext(ChatContext);
    if (!context) {
        throw new Error("useChat must be used within a ChatProvider");
    }
    return context;
}