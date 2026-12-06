// hooks/useIframeListener.ts
'use client';

import { useEffect, useRef } from 'react';

interface UseIframeListenerOptions<T = unknown> {
    type: string;
    allowedOrigin?: string; // e.g. "https://example.com" or process.env.NEXT_PUBLIC_ALLOWED_ORIGIN
    onMessage: (payload: T, event: MessageEvent) => void;
}

export function useIframeListener<T = unknown>({
    type,
    allowedOrigin,
    onMessage,
}: UseIframeListenerOptions<T>) {
    // Keep track of the latest onMessage callback
    const onMessageRef = useRef(onMessage);

    useEffect(() => {
        onMessageRef.current = onMessage;
    }, [onMessage]);

    useEffect(() => {
        const listener = (event: MessageEvent) => {
            // 1. Validate target origin if provided
            if (allowedOrigin && event.origin !== allowedOrigin) {
                return;
            }

            // 2. Filter by expected action/type structure
            if (event.data?.type === type) {
                onMessageRef.current(event.data.payload as T, event);
            }
        };

        window.addEventListener('message', listener);
        return () => window.removeEventListener('message', listener);
    }, [type, allowedOrigin]);
}


// ============================= USAGE EXAMPLE ===================
/* 
export default function CoursePage() {
    const { courseInfo } = useCourseAiChatProvider();
    const { sendMessage, selectedUserBlock, setSelectedUserBlock } = useAiChatSessionMessagesProvider();

    const { registerIframe } = useIframeSender();

    const handleTextSelectionAction = useCallback((payload: any) => {
        const { action, text, images_map, markdownWithUrl, blockId } = payload;
        let prompt = "";

        switch (action) {
            case "explain-simply":
                prompt = `Explain this concept simply: "${text}"`;
                prompt = text;
                //setSelectedTextAction("EXPLAIN_SIMPLY");
                break;
            case "summarize":
                prompt = `Summarize this text: "${text}"`;
                prompt = text;
                break;
            case "simplify":
                prompt = `Simplify this language: "${text}"`;
                prompt = text;
                //setSelectedTextAction("SIMPLIFY");
                break;
            case "ask-ai":
            default:
                prompt = `I have a question about this part: "${text}"\n\n[Your question here]`;
                prompt = text
                console.log(text, 'vmfkvkfmvkfmvkbmkgmkgmbgb');
                console.log(images_map, 'vmfkvkfmvkfmvkbmkgmkgmbgb');
                console.log(markdownWithUrl, 'vmfkvkfmvkfmvkbmkgmkgmbgb');
                setSelectedUserBlock([...selectedUserBlock, {
                    action: "ASK_AI",
                    blockId,
                    images_map,
                    text
                }])
                break;
        }
    }, [setSelectedUserBlock, selectedUserBlock]);

    const handleImageSelectionAction = useCallback((payload: any) => {
        console.log(payload, 'vmfkvkfmvkfmvkbmkgmkgmbgb');

        const { imageUrl, promptDescription } = payload;
        setSelectedUserBlock([...selectedUserBlock, {
            action: 'ASK_AI',
            blockId: payload.blockId,
            imageDescription: promptDescription,
            imageUrl,

        }])
    }, [selectedUserBlock, setSelectedUserBlock]);

    useIframeListener({
        type: "TEXT_SELECTION_ACTION",
        onMessage: handleTextSelectionAction
    })

    useIframeListener({
        type: "IMAGE_SELECTION_ACTION",
        onMessage: handleImageSelectionAction
    })

    return (
        <main className="h-full bg-background overflow-hidden">
            <iframe
                ref={registerIframe('frame-course')}
                src={`http://localhost:3005/pagesViewer?courseId=${courseInfo?.id}`}
                className="w-full h-full border-none"
                title="Page Viewer"
            />
        </main>
    );
}


*/