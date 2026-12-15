"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Options = { onComplete: (file: File) => void; onError?: (message: string) => void };

const MIME_CANDIDATES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"];

/** Records microphone audio with MediaRecorder and returns it as a File. */
export function useAudioRecorder({ onComplete, onError }: Options) {
    const [isRecording, setIsRecording] = useState(false);
    const [seconds, setSeconds] = useState(0);

    const recorderRef = useRef<MediaRecorder | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const discardRef = useRef(false);
    const cbRef = useRef({ onComplete, onError });
    cbRef.current = { onComplete, onError };

    const cleanup = useCallback(() => {
        if (timerRef.current) clearInterval(timerRef.current);
        timerRef.current = null;
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        recorderRef.current = null;
        setIsRecording(false);
        setSeconds(0);
    }, []);

    const start = useCallback(async () => {
        if (recorderRef.current) return;
        if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
            cbRef.current.onError?.("Audio recording is not supported in this browser.");
            return;
        }
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;
            const mimeType = MIME_CANDIDATES.find((m) => MediaRecorder.isTypeSupported(m));
            const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
            chunksRef.current = [];
            discardRef.current = false;

            recorder.ondataavailable = (e) => e.data.size > 0 && chunksRef.current.push(e.data);
            recorder.onstop = () => {
                const type = (recorder.mimeType || "audio/webm").split(";")[0]!;
                const ext = type.split("/")[1] ?? "webm";
                if (!discardRef.current && chunksRef.current.length) {
                    const blob = new Blob(chunksRef.current, { type });
                    cbRef.current.onComplete(new File([blob], `voice-${Date.now()}.${ext}`, { type }));
                }
                chunksRef.current = [];
                cleanup();
            };

            recorderRef.current = recorder;
            recorder.start();
            setIsRecording(true);
            timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
        } catch {
            cleanup();
            cbRef.current.onError?.("Microphone access was denied.");
        }
    }, [cleanup]);

    /** Finish and deliver the recording. */
    const stop = useCallback(() => {
        discardRef.current = false;
        recorderRef.current?.stop();
    }, []);

    /** Finish and throw the recording away. */
    const cancel = useCallback(() => {
        discardRef.current = true;
        recorderRef.current?.stop();
    }, []);

    useEffect(() => () => {
        discardRef.current = true;
        if (recorderRef.current?.state === "recording") recorderRef.current.stop();
        else cleanup();
    }, [cleanup]);

    return { isRecording, seconds, start, stop, cancel };
}
