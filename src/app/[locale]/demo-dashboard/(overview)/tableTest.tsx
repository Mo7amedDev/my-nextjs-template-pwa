import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { fetchFilteredInvoices } from '@/lib/demo-data/invoices';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

export default async function InvoicesTable({
    query,
    currentPage,
}: {
    query: string;
    currentPage: number;
}) {
    const invoices = await fetchFilteredInvoices(query, currentPage);

    return (
        <div className="rounded-md border w-full overflow-hidden ">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[100px]">Invoice</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {invoices.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                No invoices found.
                            </TableCell>
                        </TableRow>
                    ) : (
                        invoices.map((invoice) => (
                            <TableRow key={invoice.id}>
                                <TableCell className="font-medium">{invoice.id}</TableCell>
                                <TableCell>
                                    <div className="font-medium">{invoice.customer}</div>
                                    <div className="text-sm text-muted-foreground">{invoice.email}</div>
                                </TableCell>
                                <TableCell>
                                    <Badge
                                        variant={
                                            invoice.status === 'paid'
                                                ? 'default'
                                                : invoice.status === 'pending'
                                                    ? 'secondary'
                                                    : 'destructive'
                                        }
                                    >
                                        {invoice.status}
                                    </Badge>
                                </TableCell>
                                <TableCell>{invoice.date}</TableCell>
                                <TableCell className="text-right">
                                    ${invoice.amount.toFixed(2)}
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    );
}

export function InvoicesTableSkeleton({ rows = 4 }: { rows?: number }) {
    return (
        <div className="rounded-md border   overflow-hidden max-w-[calc(100vw-20px)]">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[100px]">Invoice</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {Array.from({ length: rows }).map((_, i) => (
                        <TableRow key={i}>
                            {/* Invoice ID */}
                            <TableCell className="font-medium">
                                <Skeleton className="h-4 w-16" />
                            </TableCell>

                            {/* Customer + stacked email */}
                            <TableCell>
                                <div className="space-y-1.5">
                                    <Skeleton className="h-4 w-28" />
                                    <Skeleton className="h-3.5 w-40" />
                                </div>
                            </TableCell>

                            {/* Status badge */}
                            <TableCell>
                                <Skeleton className="h-5 w-16 rounded-full" />
                            </TableCell>

                            {/* Date */}
                            <TableCell>
                                <Skeleton className="h-4 w-24" />
                            </TableCell>

                            {/* Right-aligned Amount */}
                            <TableCell className="text-right">
                                <Skeleton className="ml-auto h-4 w-16" />
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}