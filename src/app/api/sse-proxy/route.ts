import { NextRequest, NextResponse } from "next/server";
import { threadId } from "worker_threads";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
    const body = await req.json();
    const apiKey = process.env.AUTHORIZE_API_KEY || "123";
    const fastApiUrl = process.env.FASTAPI_BASE_URL || "http://localhost:8000";
    console.log(body, 'ddddvv');

    try {//ai-tuto-chat , sse-demo
        const response = await fetch(`${fastApiUrl}/chat/sse-demo`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${apiKey}`,
            },
            body: JSON.stringify(body),
            signal: req.signal,
        });

        if (!response.ok) {
            return NextResponse.json(
                { error: `FastAPI responded with ${response.status}` },
                { status: response.status }
            );
        }

        // Return the stream directly to the client
        return new NextResponse(response.body, {
            headers: {
                "Content-Type": "text/event-stream",
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
            },
        });
    } catch (error) {
        console.error("SSE Proxy Error:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}
