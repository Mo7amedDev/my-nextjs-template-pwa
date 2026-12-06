// hooks/useIframeSender.ts
'use client';

import { useRef, useCallback } from 'react';

interface PostMessageOptions {
    type: string;
    payload: unknown;
    targetOrigin?: string;
}

export function useIframeSender() {
    // Store refs to multiple iframes mapped by key or ID
    const iframeRefs = useRef<Map<string, HTMLIFrameElement>>(new Map());

    // Attach reference to an iframe element
    const registerIframe = useCallback((id: string) => (node: HTMLIFrameElement | null) => {
        if (node) {
            iframeRefs.current.set(id, node);
        } else {
            iframeRefs.current.delete(id);
        }
    }, []);

    // Send message to a specific iframe by ID
    const sendMessageToIframe = useCallback(
        (iframeId: string, { type, payload, targetOrigin = '*' }: PostMessageOptions) => {
            const iframe = iframeRefs.current.get(iframeId);
            if (iframe?.contentWindow) {
                iframe.contentWindow.postMessage({ type, payload }, targetOrigin);
            } else {
                console.warn(`[useIframeSender] Iframe with ID "${iframeId}" not found or not mounted.`);
            }
        },
        []
    );

    // Broadcast message to ALL registered iframes on the page
    const broadcastToAllIframes = useCallback(
        ({ type, payload, targetOrigin = '*' }: PostMessageOptions) => {
            iframeRefs.current.forEach((iframe) => {
                iframe.contentWindow?.postMessage({ type, payload }, targetOrigin);
            });
        },
        []
    );

    // Send message from an iframe BACK to the parent window
    const sendMessageToParent = useCallback(
        ({ type, payload, targetOrigin = '*' }: PostMessageOptions) => {
            if (typeof window !== 'undefined' && window.parent) {
                window.parent.postMessage({ type, payload }, targetOrigin);
            }
        },
        []
    );

    return {
        registerIframe,
        sendMessageToIframe,
        broadcastToAllIframes,
        sendMessageToParent,
    };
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