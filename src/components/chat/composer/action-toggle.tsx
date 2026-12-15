import { cn } from "@/lib/utils";
import type { ComposerAction } from "../types";

/** Pill toggle for a composer action such as "Think". */
export function ActionToggle({ action, active, onToggle, disabled }: { action: ComposerAction; active: boolean; onToggle: () => void; disabled?: boolean }) {
    const Icon = action.icon;
    return (
        <button type="button" onClick={onToggle} disabled={disabled} aria-pressed={active} title={action.description}
            className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors disabled:opacity-50",
                active ? "border-primary/40 bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}>
            <Icon className="size-3.5" />
            <span className="hidden sm:inline">{action.label}</span>
        </button>
    );
}
