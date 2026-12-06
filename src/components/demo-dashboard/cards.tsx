import { lusitana } from '@/components/fonts';
import { Banknote, ClockIcon, InboxIcon, User2Icon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchCardData, fetchLatestInvoices, fetchRevenue } from '@/lib/demo-data/revenue';


const iconMap = {
  collected: Banknote,
  customers: User2Icon,
  pending: ClockIcon,
  invoices: InboxIcon,
};

export default async function CardWrapper() {
  const data = await fetchCardData();

  return (
    <>
      <Cardw title="Collected" value={data.collected} type="collected" />
      <Cardw title="Pending" value={data.pending} type="pending" />
      <Cardw title="Total Invoices" value={data.totalInvoices} type="invoices" />
      <Cardw title="Total Customers" value={data.totalCustomers} type="customers" />
    </>
  );
}

export function Cardw({
  title,
  value,
  type,
}: {
  title: string;
  value: number | string;
  type: 'invoices' | 'customers' | 'pending' | 'collected';
}) {
  const Icon = iconMap[type];

  return (
    <Card className="gap-0 shadow-sm">
      <CardHeader className="flex flex-row items-center gap-2 space-y-0 p-4">
        {Icon && <Icon className="h-5 w-5 text-muted-foreground" />}
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
      </CardHeader>

      <CardContent className="p-4 pt-0">
        <p
          className={`${lusitana.className} truncate rounded-xl bg-background px-4 py-8 text-center text-2xl`}
        >
          {value}
        </p>
      </CardContent>
    </Card>
  );
}

export function CardsSkeleton() {
  return (
    <>
      {Array.from({ length: 4 }).map((_, i) => (
        <Card key={i} className="gap-0 shadow-sm">
          <CardHeader className="flex flex-row items-center gap-2 space-y-0 p-4">
            <Skeleton className="h-5 w-5 rounded-md" />
            <Skeleton className="h-4 w-24" />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="flex items-center justify-center rounded-xl bg-background px-4 py-8">
              <Skeleton className="h-7 w-12" />
            </div>
          </CardContent>
        </Card>
      ))}
    </>
  );
}

export async function RevenueChart() {
  const data = await fetchRevenue();
  const maxRevenue = Math.max(...data.map((d) => d.revenue));

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="text-base font-medium">Recent Revenue</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid h-[300px] grid-cols-6 items-end gap-4 pt-4">
          {data.map((item) => {
            const heightPercent = Math.round((item.revenue / maxRevenue) * 100);
            return (
              <div key={item.month} className="flex h-full flex-col items-center justify-end gap-2">
                <span className="text-xs text-muted-foreground">${item.revenue}</span>
                <div
                  className="w-full rounded-t-md bg-primary transition-all"
                  style={{ height: `${heightPercent}%` }}
                />
                <span className="text-xs font-medium">{item.month}</span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

export function RevenueChartSkeleton() {
  return (
    <Card className="shadow-sm">
      <CardHeader>
        <Skeleton className="h-5 w-32" />
      </CardHeader>
      <CardContent>
        <div className="grid h-[300px] grid-cols-6 items-end gap-4 pt-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex h-full flex-col items-center justify-end gap-2">
              <Skeleton className="h-3 w-10" />
              <Skeleton className="w-full rounded-t-md" style={{ height: `${35 + i * 10}%` }} />
              <Skeleton className="h-3 w-8" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export async function LatestInvoices() {
  const invoices = await fetchLatestInvoices();

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="text-base font-medium">Latest Invoices</CardTitle>
      </CardHeader>
      <CardContent className="divide-y">
        {invoices.map((invoice) => (
          <div key={invoice.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
            <div>
              <p className="text-sm font-medium">{invoice.customer}</p>
              <p className="text-xs text-muted-foreground">{invoice.email}</p>
            </div>
            <p className={`${lusitana.className} text-sm font-semibold`}>{invoice.amount}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function LatestInvoicesSkeleton() {
  return (
    <Card className="shadow-sm">
      <CardHeader>
        <Skeleton className="h-5 w-32" />
      </CardHeader>
      <CardContent className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-center justify-between">
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-36" />
            </div>
            <Skeleton className="h-4 w-14" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}