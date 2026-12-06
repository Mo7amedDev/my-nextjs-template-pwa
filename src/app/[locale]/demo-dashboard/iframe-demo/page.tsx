'use client'

import { useIframeSender } from "@/app/hooks/useIframeSender";
import { useIframeListener } from "@/app/hooks/useIframeListener";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, MessageSquare } from "lucide-react";

export default function IframeDemoPage() {
    const [messages, setMessages] = useState<string[]>([]);
    const [inputValue, setInputValue] = useState("");
    const { registerIframe, sendMessageToIframe } = useIframeSender();

    // Listen for messages FROM the iframe
    useIframeListener<string>({
        type: "MESSAGE_FROM_IFRAME",
        onMessage: (payload) => {
            setMessages(prev => [...prev, `Iframe says: ${payload}`]);
        }
    });

    const handleSend = () => {
        if (!inputValue.trim()) return;
        // Send message TO the iframe
        sendMessageToIframe("demo-iframe", {
            type: "MESSAGE_FROM_PARENT",
            payload: inputValue
        });
        setMessages(prev => [...prev, `You sent: ${inputValue}`]);
        setInputValue("");
    };

    return (
        <div className="flex flex-col h-full gap-4 p-4">
            <div className="border-b pb-4">
                <h1 className="text-2xl font-bold">Iframe Communication Demo</h1>
                <p className="text-muted-foreground">
                    Demonstrating bidirectional communication between parent and child iframe using <code>useIframeSender</code> and <code>useIframeListener</code>.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 min-h-0">
                {/* Parent Controls */}
                <Card className="flex flex-col h-full overflow-hidden">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <MessageSquare className="h-5 w-5" /> Parent Window
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col gap-4 overflow-hidden">
                        <div className="flex gap-2">
                            <Input 
                                placeholder="Type a message to send to iframe..." 
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            />
                            <Button onClick={handleSend}>
                                <Send className="h-4 w-4 mr-2" /> Send
                            </Button>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto border rounded-md p-4 bg-muted/30 space-y-2">
                            <p className="text-sm font-semibold border-b pb-1 mb-2">Message Log:</p>
                            {messages.length === 0 && <p className="text-muted-foreground text-sm italic">No messages yet...</p>}
                            {messages.map((msg, i) => (
                                <div key={i} className="text-sm py-1 border-b border-muted last:border-0">
                                    {msg}
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Child Iframe (Self-contained for demo) */}
                <Card className="flex flex-col h-full overflow-hidden border-primary/20 shadow-lg">
                    <CardHeader className="bg-primary/5">
                        <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground">
                            Iframe Content
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 p-0">
                        {/* We use a data URI or a simple file. To make it work in a template, 
                            we'll point it to a special "inner" page we'll create next. 
                            Since we're in [locale] dashboard, we can point to a child path.
                        */}
                        <iframe
                            ref={registerIframe("demo-iframe")}
                            src="./iframe-demo/inner"
                            className="w-full h-full border-none"
                            title="Demo Iframe"
                        />
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
