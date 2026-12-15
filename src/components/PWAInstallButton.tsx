"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Download, Share, X } from "lucide-react";

/** Chrome/Edge/Android install prompt event (not in lib.dom). */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

declare global {
  interface Window {
    /** Captured by the inline <head> script in the root layout. */
    deferredPWAPrompt?: BeforeInstallPromptEvent;
  }
}

const DISMISS_KEY = "pwa-install-dismissed-at";
const DISMISS_DAYS = 7;

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIosSafari() {
  const ua = window.navigator.userAgent;
  const isIos = /iPad|iPhone|iPod/.test(ua) || (ua.includes("Mac") && navigator.maxTouchPoints > 1);
  return isIos && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
}

function recentlyDismissed() {
  const at = Number(localStorage.getItem(DISMISS_KEY));
  return !!at && Date.now() - at < DISMISS_DAYS * 24 * 60 * 60 * 1000;
}

/**
 * "Install app" prompt.
 * - Chrome/Edge/Android: shows a button once the browser says the app is installable.
 * - iOS Safari (no install API): shows a short "Share → Add to Home Screen" hint.
 * Dismissible; stays hidden for a week after dismissal and once installed.
 * The service worker itself is registered by <SerwistProvider> in the root layout.
 */
export default function PWAInstallButton() {
  const [prompt, setPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosHint, setShowIosHint] = useState(false);

  useEffect(() => {
    if (isStandalone() || recentlyDismissed()) return;

    if (isIosSafari()) {
      setShowIosHint(true);
      return;
    }

    const capture = (e: Event) => {
      e.preventDefault();
      setPrompt(e as BeforeInstallPromptEvent);
    };
    const fromHead = () => window.deferredPWAPrompt && setPrompt(window.deferredPWAPrompt);
    const onInstalled = () => {
      setPrompt(null);
      window.deferredPWAPrompt = undefined;
    };

    // The head script may already have captured the event before hydration.
    fromHead();
    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("pwa-prompt-captured", fromHead);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", capture);
      window.removeEventListener("pwa-prompt-captured", fromHead);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setPrompt(null);
    setShowIosHint(false);
  };

  const install = async () => {
    if (!prompt) return;
    await prompt.prompt();
    await prompt.userChoice;
    // The event can only be used once.
    window.deferredPWAPrompt = undefined;
    setPrompt(null);
  };

  if (!prompt && !showIosHint) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="fixed bottom-4 start-4 z-50 flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-xl border bg-card p-2 ps-3 text-card-foreground shadow-lg"
    >
      {prompt ? (
        <button
          onClick={install}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          <Download className="size-4" />
          Install app
        </button>
      ) : (
        <p className="flex items-center gap-1.5 text-sm">
          Install: tap <Share className="size-4" aria-label="Share" /> then &ldquo;Add to Home Screen&rdquo;
        </p>
      )}
      <button
        onClick={dismiss}
        aria-label="Dismiss"
        className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
      >
        <X className="size-4" />
      </button>
    </motion.div>
  );
}
