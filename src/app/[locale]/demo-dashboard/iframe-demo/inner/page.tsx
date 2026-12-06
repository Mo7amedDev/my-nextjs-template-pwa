'use client'

import { useIframeListener } from "@/app/hooks/useIframeListener";
import { useIframeSender } from "@/app/hooks/useIframeSender";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Send, Reply } from "lucide-react";

export default function IframeInnerPage() {
    const [receivedMessages, setReceivedMessages] = useState<string[]>([]);
    const [replyValue, setReplyValue] = useState("");
    const { sendMessageToParent } = useIframeSender();

    // Listen for messages FROM the parent
    useIframeListener<string>({
        type: "MESSAGE_FROM_PARENT",
        onMessage: (payload) => {
            setReceivedMessages(prev => [...prev, `Parent says: ${payload}`]);
        }
    });

    const handleReply = () => {
        if (!replyValue.trim()) return;
        // Send message BACK to parent
        sendMessageToParent({
            type: "MESSAGE_FROM_IFRAME",
            payload: replyValue
        });
        setReplyValue("");
    };

    return (
        <div className="p-4 h-full bg-background flex flex-col gap-4 border-l-4 border-primary">
            <div className="space-y-1">
                <h3 className="font-bold text-primary italic">Inside the Iframe</h3>
                <p className="text-xs text-muted-foreground">This content is running in a separate <code>&lt;iframe&gt;</code> context.</p>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 border rounded p-3 bg-accent/20">
                {receivedMessages.length === 0 && (
                    <p className="text-xs text-muted-foreground text-center py-4">Waiting for messages from parent...</p>
                )}
                {receivedMessages.map((msg, i) => (
                    <div key={i} className="text-xs p-2 bg-background rounded border shadow-sm">
                        {msg}
                    </div>
                ))}
            </div>

            <div className="flex gap-2">
                <Input 
                    placeholder="Reply to parent..." 
                    className="h-8 text-xs"
                    value={replyValue}
                    onChange={(e) => setReplyValue(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleReply()}
                />
                <Button size="sm" className="h-8 text-xs" onClick={handleReply}>
                    <Reply className="h-3 w-3 mr-1" /> Reply
                </Button>
            </div>
        </div>
    );
}
