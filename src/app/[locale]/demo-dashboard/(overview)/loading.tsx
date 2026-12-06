import { lusitana } from "@/components/fonts";
import { CardsSkeleton, LatestInvoicesSkeleton, RevenueChartSkeleton } from "@/components/demo-dashboard/cards";
import { InvoicesTableSkeleton } from "./tableTest";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";

function DashboardSkeleton() {
  return (
    <ScrollArea className="h-full overflow-auto w-full">
      <main className="h-full py-3 px-3 flex flex-col gap-3">
        {/* Heading + Welcome text */}
        <div>
          <h1 className={`${lusitana.className} text-xl md:text-2xl`}>
            Dashboard
          </h1>
          <p>
            Welcome back
          </p>
        </div>

        {/* Search bar skeleton */}
        <Skeleton className="h-9 w-full rounded-md" />

        {/* 4 KPI Cards */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <CardsSkeleton />
        </div>

        {/* Invoices Table */}
        <InvoicesTableSkeleton />

        {/* Pagination skeleton */}
        <div className="mt-5 flex w-full justify-center">
          <Skeleton className="h-9 w-64 rounded-md" />
        </div>

        {/* Revenue Chart + Latest Invoices */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-4 lg:grid-cols-3">
          <RevenueChartSkeleton />
          <LatestInvoicesSkeleton />
        </div>
      </main>
    </ScrollArea>
  );
}

export default function Loading() {
  return <DashboardSkeleton />;
}