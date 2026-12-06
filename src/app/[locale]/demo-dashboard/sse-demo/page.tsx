"use client";

import { useState } from "react";
import { useSSE } from "@/app/hooks/useSSE";
import { Button } from "@/components/ui/button";
import { Brain, Send, StopCircle, RefreshCw } from "lucide-react";

export default function SSEDemoPage() {
    const [message, setMessage] = useState("");
    const [chunks, setChunks] = useState<any[]>([]);

    const { start, abort, status } = useSSE("/api/sse-proxy", {
        onStart: () => {
            setChunks([]);
            console.log("Generation started");
        },
        onFirstChunk: (data) => console.log("First chunk received:", data),
        onMessage: (data) => {
            setChunks((prev) => [...prev, data]);
        },
        onFinish: () => console.log("Generation finished"),
        onError: (error) => console.error("SSE Error:", error),
        onAbort: () => console.log("Generation cancelled"),
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!message.trim()) return;
        start({ message });
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-background to-secondary/20 p-4">
            <div className="w-full max-w-2xl">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="w-16 h-16 gradient-primary rounded-2xl flex items-center justify-center shadow-soft mx-auto mb-4">
                        <Brain className="w-8 h-8 text-primary" />
                    </div>
                    <h1 className="text-3xl font-bold text-foreground">SSE Streaming Demo</h1>
                    <p className="text-muted-foreground mt-2">
                        Next.js → FastAPI (Streaming JSON Chunks)
                    </p>
                </div>

                {/* Main Content */}
                <div className="bg-card rounded-2xl shadow-card border border-border/50 p-6 space-y-6">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="text-sm font-medium text-foreground mb-2 block">
                                Message to FastAPI
                            </label>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    className="w-full h-11 pl-4 pr-12 bg-secondary/50 border border-border/50 rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
                                    placeholder="Explain derivatives..."
                                    disabled={status === "connecting" || status === "streaming"}
                                />
                                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                                    {status === "streaming" || status === "connecting" ? (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                abort();
                                            }}
                                            className="h-8 w-8 p-0 text-destructive"
                                        >
                                            <StopCircle className="w-5 h-5" />
                                        </Button>
                                    ) : (
                                        <Button
                                            type="submit"
                                            variant="ghost"
                                            size="sm"
                                            className="h-8 w-8 p-0 text-primary"
                                            disabled={!message.trim()}
                                        >
                                            <Send className="w-5 h-5" />
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </form>

                    {/* Status Indicator */}
                    <div className="flex items-center gap-2 text-sm">
                        <span className="text-muted-foreground">Status:</span>
                        <span className={`font-medium ${
                            status === "streaming" ? "text-primary" : 
                            status === "error" ? "text-destructive" : 
                            "text-foreground"
                        }`}>
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                        </span>
                        {status === "streaming" && (
                            <RefreshCw className="w-3 h-3 animate-spin text-primary" />
                        )}
                    </div>

                    {/* Chunks Output */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground block">
                            Received Chunks (JSON.stringify):
                        </label>
                        <div className="bg-secondary/30 rounded-xl p-4 min-h-[200px] max-h-[400px] overflow-auto border border-border/50 font-mono text-xs space-y-2">
                            {chunks.length === 0 && status === "idle" && (
                                <p className="text-muted-foreground italic">No data received yet.</p>
                            )}
                            {chunks.map((chunk, index) => (
                                <div key={index} className="p-2 bg-background/50 rounded border border-border/30">
                                    {JSON.stringify(chunk, null, 2)}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
