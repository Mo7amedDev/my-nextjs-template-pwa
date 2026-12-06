'use client'

import { useInfiniteScroll } from "@/app/hooks/useInfiniteScroll";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2 } from "lucide-react";

type Item = {
    id: number;
    name: string;
};

export default function InfiniteScrollApiPage() {
    const {
        data,
        loading,
        hasMore,
        lastElementRef
    } = useInfiniteScroll<Item>({
        fetcher: async ({ page, limit }) => {
            const res = await fetch(`/api/demo-data-infinte-scroll?page=${page}&limit=${limit}`);
            if (!res.ok) throw new Error("Failed to fetch");
            return res.json();
        },
        limit: 20
    });

    return (
        <div className="flex flex-col h-full ">
            <div className="p-4 border-b">
                <h1 className="text-2xl font-bold">Infinite Scroll (API Route)</h1>
                <p className="text-muted-foreground">
                    This page demonstrates infinite scroll using a client-side fetch to an API route.
                </p>
            </div>

            <ScrollArea className="flex-1 overflow-y-auto p-4 mb-10">
                <div className="max-w-2xl mx-auto space-y-4">
                    {data.map((item, index) => (
                        <div
                            key={`${item.id}-${index}`}
                            ref={index === data.length - 1 ? lastElementRef : null}
                            className="p-6 rounded-xl border bg-card hover:shadow-md transition-shadow"
                        >
                            <p className="font-semibold text-lg">{item.name}</p>
                            <p className="text-sm text-muted-foreground">Fetched via GET /api/demo-data-inifinte-scroll</p>
                            <div className="mt-2 text-xs font-mono bg-muted p-1 rounded inline-block">
                                ID: {item.id}
                            </div>
                        </div>
                    ))}

                    {loading && (
                        <div className="flex justify-center p-8">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    )}

                    {!hasMore && data.length > 0 && (
                        <div className="text-center py-8">
                            <p className="text-muted-foreground">You've reached the end of the list.</p>
                        </div>
                    )}
                </div>
            </ScrollArea>
        </div>
    );
}
