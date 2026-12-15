"use client";

import { useEffect } from "react";

/**
 * Mirrors `window.visualViewport` into the CSS variables `--vv-height` and
 * `--vv-top` on <html>, so layouts can fit the *visible* area when a mobile
 * virtual keyboard is open (see `.app-viewport-height` in globals.css).
 *
 * Writes straight to the DOM (no React state) so keyboard animations cause
 * no re-renders. Pinch-zoom is ignored (vars removed) so zooming never
 * resizes the layout.
 */
export function useVisualViewportCssVars() {
    useEffect(() => {
        const vv = window.visualViewport;
        if (!vv) return;

        const root = document.documentElement;
        let raf = 0;

        const clear = () => {
            root.style.removeProperty("--vv-height");
            root.style.removeProperty("--vv-top");
        };

        const apply = () => {
            raf = 0;
            if (vv.scale !== 1) return clear();
            root.style.setProperty("--vv-height", `${vv.height}px`);
            root.style.setProperty("--vv-top", `${vv.offsetTop}px`);
            // iOS scrolls the page to reveal the focused input; undo it.
            if (window.scrollY !== 0) window.scrollTo(0, 0);
        };

        const schedule = () => {
            if (!raf) raf = requestAnimationFrame(apply);
        };

        apply();
        vv.addEventListener("resize", schedule);
        vv.addEventListener("scroll", schedule);

        return () => {
            vv.removeEventListener("resize", schedule);
            vv.removeEventListener("scroll", schedule);
            if (raf) cancelAnimationFrame(raf);
            clear();
        };
    }, []);
}
