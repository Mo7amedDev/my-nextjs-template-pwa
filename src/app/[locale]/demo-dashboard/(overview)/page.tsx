import { lusitana } from "@/components/fonts";

import CardWrapper, { CardsSkeleton, LatestInvoices, LatestInvoicesSkeleton, RevenueChart, RevenueChartSkeleton } from "@/components/demo-dashboard/cards";
import Search from "@/components/demo-dashboard/search";
import { Suspense } from "react";
import InvoicesTable, { InvoicesTableSkeleton } from "./tableTest";
import Pagination from "@/components/demo-dashboard/pagination";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

async function fetchInvoicesPages(query: string) {
    await new Promise((res) => setTimeout(res, 3000));
    return 10;
}

export default async function OverviewPage({
    searchParams
}: { searchParams: Promise<{ query?: string, page?: string }> }) {

    const { query, page: currentPage } = await searchParams;
    const totalPages = await fetchInvoicesPages(query || '');

    return (
        <ScrollArea className="h-full w-full overflow-auto  ">
            <main className="h-full w-full py-3 px-3 flex flex-col gap-3">
                <div>
                    <h1 className={`${lusitana.className} text-xl md:text-2xl`}>
                        Dashboard
                    </h1>
                    <p>
                        Welcome back
                    </p>
                </div>

                <Search placeholder="Search invoices..." />
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    <Suspense fallback={<CardsSkeleton />}>
                        <CardWrapper />
                    </Suspense>
                </div>
                <ScrollArea className="rounded-md border max-w-[calc(100vw-20px)] min-w-0 overflow-auto ">
                    <Suspense key={(query || '') + currentPage} fallback={<InvoicesTableSkeleton />}>
                        <InvoicesTable query={query || ''} currentPage={Number(currentPage) || 1} />
                    </Suspense>
                    <ScrollBar orientation="horizontal" />
                </ScrollArea>

                <div className="mt-5 flex w-full justify-center">
                    <Pagination totalPages={totalPages} />
                </div>
                <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-4 lg:grid-cols-3">

                    <Suspense fallback={<RevenueChartSkeleton />}>
                        <RevenueChart />
                    </Suspense>

                    <Suspense fallback={<LatestInvoicesSkeleton />}>
                        <LatestInvoices />
                    </Suspense>
                </div>
            </main>
        </ScrollArea>
    )
}