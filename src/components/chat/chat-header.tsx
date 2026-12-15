import { Bot } from "lucide-react";

export function ChatHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
    return (
        <div className="shrink-0 flex items-center gap-3 border-b bg-card/50 p-4 backdrop-blur-sm">
            <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
                <Bot className="size-6 text-primary" />
            </div>
            <div className="min-w-0 flex-1">
                <h1 className="truncate font-bold">{title}</h1>
                {subtitle && <p className="truncate text-xs text-muted-foreground">{subtitle}</p>}
            </div>
            {actions}
        </div>
    );
}
