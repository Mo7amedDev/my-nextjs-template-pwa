import { X, FileText, Music } from "lucide-react";
import type { PendingFile } from "../types";
import { formatBytes, getAttachmentKind } from "../utils";

/** Chips/thumbnails for files queued in the composer. */
export function PendingAttachments({ files, onRemove, disabled }: { files: PendingFile[]; onRemove: (id: string) => void; disabled?: boolean }) {
    if (!files.length) return null;
    return (
        <div className="flex gap-2 overflow-x-auto px-3 pt-3">
            {files.map(({ id, file, previewUrl }) => {
                const kind = getAttachmentKind(file.type);
                return (
                    <div key={id} className="group relative shrink-0">
                        {previewUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={previewUrl} alt={file.name} className="size-16 rounded-xl border object-cover" />
                        ) : (
                            <div className="flex h-16 w-40 items-center gap-2 rounded-xl border bg-muted/50 px-3">
                                {kind === "audio" ? <Music className="size-5 shrink-0 text-muted-foreground" /> : <FileText className="size-5 shrink-0 text-muted-foreground" />}
                                <div className="min-w-0">
                                    <p className="truncate text-xs font-medium">{file.name}</p>
                                    <p className="text-[10px] text-muted-foreground">{formatBytes(file.size)}</p>
                                </div>
                            </div>
                        )}
                        <button type="button" onClick={() => onRemove(id)} disabled={disabled}
                            aria-label={`Remove ${file.name}`}
                            className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full border bg-background text-muted-foreground shadow-sm hover:text-foreground disabled:opacity-50">
                            <X className="size-3" />
                        </button>
                    </div>
                );
            })}
        </div>
    );
}
