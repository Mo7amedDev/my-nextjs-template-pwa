import { FileText, Download } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Attachment } from "./types";
import { formatBytes, getAttachmentKind } from "./utils";

/** Renders a message's attachments: image grid, audio/video players, file chips. */
export function MessageAttachments({ attachments, className }: { attachments: Attachment[]; className?: string }) {
    if (!attachments.length) return null;

    const images = attachments.filter((a) => getAttachmentKind(a.type) === "image");
    const others = attachments.filter((a) => getAttachmentKind(a.type) !== "image");

    return (
        <div className={cn("flex flex-col gap-2", className)}>
            {images.length > 0 && (
                <div className={cn("grid gap-1.5", images.length === 1 ? "grid-cols-1" : "grid-cols-2")}>
                    {images.map((img) => (
                        <a key={img.url} href={img.url} target="_blank" rel="noreferrer"
                            className="block overflow-hidden rounded-xl border bg-muted">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={img.url} alt={img.name} loading="lazy"
                                className={cn("w-full object-cover", images.length === 1 ? "max-h-72" : "aspect-square")} />
                        </a>
                    ))}
                </div>
            )}
            {others.map((a) => {
                const kind = getAttachmentKind(a.type);
                if (kind === "audio") return <audio key={a.url} src={a.url} controls preload="metadata" className="h-10 w-full max-w-64" />;
                if (kind === "video") return <video key={a.url} src={a.url} controls preload="metadata" className="max-h-64 w-full rounded-xl" />;
                return (
                    <a key={a.url} href={a.url} target="_blank" rel="noreferrer" download={a.name}
                        className="flex items-center gap-2 rounded-xl border bg-background/60 px-3 py-2 text-foreground hover:bg-background">
                        <FileText className="size-4 shrink-0 text-muted-foreground" />
                        <span className="min-w-0 flex-1 truncate text-xs font-medium">{a.name}</span>
                        <span className="text-[10px] text-muted-foreground">{formatBytes(a.size)}</span>
                        <Download className="size-3.5 shrink-0 text-muted-foreground" />
                    </a>
                );
            })}
        </div>
    );
}
