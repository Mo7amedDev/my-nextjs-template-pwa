import { Check, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDuration } from "../utils";

/** Replaces the text area while the microphone is recording. */
export function RecordingBar({ seconds, onCancel, onConfirm }: { seconds: number; onCancel: () => void; onConfirm: () => void }) {
    return (
        <div className="flex items-center gap-3 px-3 py-3" role="status" aria-live="polite">
            <span className="relative flex size-2.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-destructive opacity-75" />
                <span className="relative inline-flex size-2.5 rounded-full bg-destructive" />
            </span>
            <span className="text-sm font-medium tabular-nums">{formatDuration(seconds)}</span>
            <span className="flex-1 text-sm text-muted-foreground">Recording…</span>
            <Button type="button" variant="ghost" size="icon" className="size-8 rounded-full" onClick={onCancel} aria-label="Discard recording">
                <Trash2 className="size-4" />
            </Button>
            <Button type="button" size="icon" className="size-8 rounded-full" onClick={onConfirm} aria-label="Attach recording">
                <Check className="size-4" />
            </Button>
        </div>
    );
}
