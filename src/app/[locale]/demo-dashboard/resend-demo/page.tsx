"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, Send, User, MessageSquare, Inbox, Trash2, ArrowLeft, Sparkles } from "lucide-react";
import { sendContactReplyAction, sendWelcomMessageAction } from "@/actions/resend-demo-message";
import { toast } from "sonner";

const MOCK_EMAILS = [
    {
        id: "1",
        name: "Simo",
        email: "programmingi77i@gmail.com",
        subject: "Question about the template",
        message: "Hi, I'm interested in using this Next.js PWA template for my next project. Is it easy to customize the theme?",
        date: "2 mins ago",
        read: false
    },
    {
        id: "2",
        name: "Sarah Smith",
        email: "programmingi77i@gmail.com",
        subject: "Deployment Issue",
        message: "I'm having some trouble deploying to Vercel with the Serwist configuration. Could you provide some guidance?",
        date: "1 hour ago",
        read: true
    },
    {
        id: "3",
        name: "Tech Support",
        email: "programmingi77i@gmail.com",
        subject: "API Key Update",
        message: "Just a reminder that you should rotate your API keys every 90 days for better security.",
        date: "5 hours ago",
        read: true
    }
];

export default function DemoResendPage() {
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [replyText, setReplyText] = useState("");
    const [isSending, setIsSending] = useState(false);
    const [isSendingWelcome, setIsSendingWelcome] = useState(false);

    const selectedEmail = MOCK_EMAILS.find(e => e.id === selectedId);

    const handleSendWelcome = async () => {
        const targetEmail = selectedEmail ? selectedEmail.email : "programmingi77i@gmail.com";
        const targetName = selectedEmail ? selectedEmail.name : "User";
        
        setIsSendingWelcome(true);
        try {
            await sendWelcomMessageAction(targetEmail, targetName);
            toast.success(`Welcome email sent to ${targetEmail}`);
        } catch (error) {
            toast.error("Failed to send welcome email.");
        } finally {
            setIsSendingWelcome(false);
        }
    };

    const handleSendReply = async () => {
        if (!selectedEmail || !replyText.trim()) return;

        setIsSending(true);
        try {
            await sendContactReplyAction(
                selectedEmail.email,
                selectedEmail.name,
                replyText
            );
            toast.success(`Reply sent to ${selectedEmail.email}`);
            setReplyText("");
            setSelectedId(null);
        } catch (error) {
            toast.error("Failed to send email. Please check your RESEND_API_KEY.");
        } finally {
            setIsSending(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-background to-secondary/20 p-4 md:p-8">
            <div className="max-w-6xl mx-auto space-y-8">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 gradient-primary rounded-xl flex items-center justify-center shadow-soft">
                            <Mail className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-foreground">Inbox Demo</h1>
                            <p className="text-sm text-muted-foreground">Test Resend integration by replying to mock emails</p>
                        </div>
                    </div>
                    <Button 
                        onClick={handleSendWelcome} 
                        disabled={isSendingWelcome}
                        variant="outline"
                        className="bg-background shadow-soft border-primary/20 text-primary hover:text-primary hover:bg-primary/5"
                    >
                        {isSendingWelcome ? (
                            <span className="flex items-center gap-2">
                                <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                                Sending Welcome...
                            </span>
                        ) : (
                            <span className="flex items-center gap-2">
                                <Sparkles className="w-4 h-4" />
                                Send Test Welcome Email
                            </span>
                        )}
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 h-[700px]">
                    {/* Sidebar / List */}
                    <Card className={`md:col-span-4 flex flex-col overflow-hidden ${selectedId ? 'hidden md:flex' : 'flex'}`}>
                        <CardHeader className="border-b bg-muted/30 py-4">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <Inbox className="w-4 h-4" /> Inbox
                                </CardTitle>
                                <span className="bg-primary/10 text-primary text-xs font-bold px-2 py-0.5 rounded-full">
                                    {MOCK_EMAILS.length}
                                </span>
                            </div>
                        </CardHeader>
                        <CardContent className="p-0 overflow-auto flex-1">
                            {MOCK_EMAILS.map((email) => (
                                <div
                                    key={email.id}
                                    onClick={() => setSelectedId(email.id)}
                                    className={`p-4 border-b cursor-pointer transition-colors hover:bg-muted/50 ${selectedId === email.id ? 'bg-primary/5 border-l-4 border-l-primary' : ''
                                        } ${!email.read ? 'bg-background' : 'bg-muted/20'}`}
                                >
                                    <div className="flex justify-between items-start mb-1">
                                        <span className={`text-sm font-medium ${!email.read ? 'text-foreground' : 'text-muted-foreground'}`}>
                                            {email.name}
                                        </span>
                                        <span className="text-[10px] text-muted-foreground">{email.date}</span>
                                    </div>
                                    <p className="text-xs font-semibold truncate text-foreground mb-1">{email.subject}</p>
                                    <p className="text-xs text-muted-foreground line-clamp-2">{email.message}</p>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    {/* Content / Detail */}
                    <Card className={`md:col-span-8 flex flex-col overflow-hidden ${!selectedId ? 'hidden md:flex' : 'flex'}`}>
                        {selectedEmail ? (
                            <>
                                <CardHeader className="border-b bg-muted/30 py-4">
                                    <div className="flex items-center justify-between">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="md:hidden -ml-2"
                                            onClick={() => setSelectedId(null)}
                                        >
                                            <ArrowLeft className="w-4 h-4 mr-1" /> Back
                                        </Button>
                                        <div className="flex items-center gap-2">
                                            <Button 
                                                variant="outline" 
                                                size="sm" 
                                                onClick={handleSendWelcome}
                                                disabled={isSendingWelcome}
                                                className="h-8 gap-1.5 text-xs border-primary/20 text-primary hover:text-primary hover:bg-primary/5"
                                            >
                                                {isSendingWelcome ? (
                                                    <div className="w-3 h-3 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                                                ) : (
                                                    <Sparkles className="w-3 h-3" />
                                                )}
                                                Send Welcome
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                    <div className="mt-4">
                                        <CardTitle className="text-xl mb-2">{selectedEmail.subject}</CardTitle>
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center">
                                                <User className="w-5 h-5 text-muted-foreground" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium truncate">{selectedEmail.name}</p>
                                                <p className="text-xs text-muted-foreground truncate">{selectedEmail.email}</p>
                                            </div>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="flex-1 overflow-auto p-6">
                                    <div className="prose prose-sm max-w-none text-foreground/80 leading-relaxed whitespace-pre-wrap">
                                        {selectedEmail.message}
                                    </div>

                                    {/* Reply Section */}
                                    <div className="mt-12 space-y-4 pt-6 border-t">
                                        <div className="flex items-center gap-2 text-sm font-medium text-primary">
                                            <MessageSquare className="w-4 h-4" />
                                            Reply to Message
                                        </div>
                                        <textarea
                                            value={replyText}
                                            onChange={(e) => setReplyText(e.target.value)}
                                            placeholder={`Type your reply to ${selectedEmail.name}...`}
                                            className="w-full min-h-[150px] p-4 bg-secondary/30 border border-border/50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all resize-none"
                                        />
                                        <div className="flex justify-end">
                                            <Button
                                                onClick={handleSendReply}
                                                disabled={isSending || !replyText.trim()}
                                                className="gradient-primary text-primary-foreground shadow-soft"
                                            >
                                                {isSending ? (
                                                    <span className="flex items-center gap-2">
                                                        <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                                                        Sending...
                                                    </span>
                                                ) : (
                                                    <span className="flex items-center gap-2">
                                                        <Send className="w-4 h-4" />
                                                        Send Reply
                                                    </span>
                                                )}
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </>
                        ) : (
                            <CardContent className="flex-1 flex flex-col items-center justify-center text-center p-12">
                                <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-6">
                                    <Inbox className="w-10 h-10 text-muted-foreground/40" />
                                </div>
                                <h3 className="text-lg font-medium mb-2 text-foreground">Select a message</h3>
                                <p className="text-sm text-muted-foreground max-w-[250px]">
                                    Choose an email from the list to read it and send a reply via Resend.
                                </p>
                            </CardContent>
                        )}
                    </Card>
                </div>
            </div>
        </div>
    );
}
