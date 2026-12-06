import { FormEvent, RefObject, useState } from "react";
import { useSSE } from "@/app/hooks/useSSE";
import { useAutoScroll } from "@/app/hooks/useAutoScroll";

type Message = {
    id: string;
    role: "user" | "ai";
    content: string;
};

type AIData = {
    type: string;
    content: string;
};

export type UseChatDemoReturn = {
    input: string;
    setInput: React.Dispatch<React.SetStateAction<string>>;
    messages: Message[];
    scrollRef: RefObject<HTMLDivElement | null>;
    isStreaming: boolean;
    status: ReturnType<typeof useSSE<AIData>>["status"];
    abort: () => void;
    handleSubmit: (e: FormEvent) => void;
};

export function useChatDemo() {
    const [input, setInput] = useState("");
    const [messages, setMessages] = useState<Message[]>([]);

    // Using useAutoScroll hook
    const scrollRef = useAutoScroll([messages]);

    const { start, abort, status, isStreaming } = useSSE<AIData>("/api/sse-proxy", {
        onStart: () => {
            // Add a placeholder AI message when streaming starts
            setMessages((prev) => [
                ...prev,
                { id: Date.now().toString(), role: "ai", content: "" },
            ]);
        },
        onMessage: (data) => {
            if (data.type === "text") {
                setMessages((prev) => {
                    const last = prev[prev.length - 1];
                    if (last && last.role === "ai") {
                        return [
                            ...prev.slice(0, -1),
                            { ...last, content: last.content + data.content },
                        ];
                    }
                    return prev;
                });
            }
        },
        onError: (error) => {
            console.error("Chat SSE Error:", error);
        },
        onFinish: () => {
            console.log(messages, 'dcmcmmcccccccccccccccccmcmccmv');

        }
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isStreaming) return;

        const userMessage: Message = {
            id: (Date.now() - 1).toString(),
            role: "user",
            content: input,
        };

        setMessages((prev) => [...prev, userMessage]);
        start({ message: input });
        setInput("");
    };

    return {
        input,
        setInput,
        messages,
        scrollRef,
        isStreaming,
        status,
        abort,
        handleSubmit,
    };
}