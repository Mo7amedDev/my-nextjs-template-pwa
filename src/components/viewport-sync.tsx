"use client";

import { useVisualViewportCssVars } from "@/app/hooks/useVisualViewport";

/** Render once inside a layout that uses `.app-viewport-height`. */
export function ViewportSync() {
    useVisualViewportCssVars();
    return null;
}
