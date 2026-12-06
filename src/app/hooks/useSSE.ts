"use client";

import { useCallback, useRef, useState } from "react";
import { fetchEventSource } from "@microsoft/fetch-event-source";

type SSEStatus =
    | "idle"
    | "connecting"
    | "streaming"
    | "completed"
    | "error"
    | "aborted";

type SSECallbacks<T> = {
    onStart?: () => void;
    onFirstChunk?: (data: T) => void;
    onMessage?: (data: T) => void;
    onFinish?: () => void;
    onError?: (error: Error) => void;
    onAbort?: () => void;
};

export function useSSE<T = unknown>(
    url: string,
    callbacks: SSECallbacks<T> = {}
) {
    const [status, setStatus] = useState<SSEStatus>("idle");

    const controllerRef = useRef<AbortController | null>(null);
    const callbacksRef = useRef(callbacks);

    callbacksRef.current = callbacks;

    const start = useCallback(async (body?: unknown) => {
        controllerRef.current?.abort();

        const controller = new AbortController();
        controllerRef.current = controller;

        let firstChunk = true;

        setStatus("connecting");
        callbacksRef.current.onStart?.();

        try {
            await fetchEventSource(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(body),
                signal: controller.signal,

                // Prevent visibility-based reconnections.
                openWhenHidden: true,

                async onopen(response) {
                    if (controller.signal.aborted) return;
                    if (!response.ok) {
                        throw new Error(`HTTP ${response.status}`);
                    }
                },

                onmessage(event) {
                    if (controller.signal.aborted) return;
                    if (!event.data) return;

                    const data = JSON.parse(event.data) as T;

                    if ((data as any).type === "done") {
                        return;
                    }

                    setStatus("streaming");

                    if (firstChunk) {
                        firstChunk = false;
                        callbacksRef.current.onFirstChunk?.(data);
                    }

                    callbacksRef.current.onMessage?.(data);
                },

                async onclose() {
                    if (controller.signal.aborted) return;
                    setStatus("completed");
                    callbacksRef.current.onFinish?.();
                },

                onerror(error) {
                    if (controller.signal.aborted) {
                        throw error; // Stop retrying
                    }
                    // Throw to prevent automatic retries.
                    throw error;
                },
            });

        } catch (error) {
            if (controller.signal.aborted) {
                return;
            }

            setStatus("error");

            callbacksRef.current.onError?.(
                error instanceof Error
                    ? error
                    : new Error(String(error))
            );

        } finally {
            if (controllerRef.current === controller) {
                controllerRef.current = null;
            }
        }
    }, [url]);

    const abort = useCallback(() => {
        const controller = controllerRef.current;

        if (!controller) return;

        controllerRef.current = null;

        setStatus("aborted");

        controller.abort();

        callbacksRef.current.onAbort?.();

    }, []);

    return {
        start,
        abort,
        status,
        isStreaming: status === "connecting" || status === "streaming",
    };
}