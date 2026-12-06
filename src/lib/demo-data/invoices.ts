export interface Invoice {
    id: string;
    customer: string;
    email: string;
    amount: number;
    status: 'paid' | 'pending' | 'overdue';
    date: string;
}

const MOCK_INVOICES: Invoice[] = [
    { id: 'INV-001', customer: 'Liam Johnson', email: 'liam@example.com', amount: 250.00, status: 'paid', date: '2026-11-12' },
    { id: 'INV-002', customer: 'Olivia Smith', email: 'olivia@example.com', amount: 150.00, status: 'pending', date: '2026-11-15' },
    { id: 'INV-003', customer: 'Noah Williams', email: 'noah@example.com', amount: 350.00, status: 'overdue', date: '2026-11-18' },
    { id: 'INV-004', customer: 'Emma Brown', email: 'emma@example.com', amount: 450.00, status: 'paid', date: '2026-11-20' },
    { id: 'INV-005', customer: 'Ava Jones', email: 'ava@example.com', amount: 550.00, status: 'pending', date: '2026-11-22' },
    { id: 'INV-006', customer: 'Sophia Garcia', email: 'sophia@example.com', amount: 200.00, status: 'paid', date: '2026-11-25' },
    { id: 'INV-007', customer: 'Lucas Miller', email: 'lucas@example.com', amount: 300.00, status: 'paid', date: '2026-11-28' },
    { id: 'INV-008', customer: 'Mia Davis', email: 'mia@example.com', amount: 120.00, status: 'overdue', date: '2026-12-01' },
];

const ITEMS_PER_PAGE = 4;

export async function fetchFilteredInvoices(
    query: string,
    currentPage: number
): Promise<Invoice[]> {
    // Simulate network latency (1.5s) to trigger Suspense fallback
    await new Promise((resolve) => setTimeout(resolve, 3000));

    const lowerQuery = query.toLowerCase();

    // Filter by customer name, email, or status
    const filtered = query ? MOCK_INVOICES.filter(
        (inv) =>
            inv.customer.toLowerCase().includes(lowerQuery) ||
            inv.email.toLowerCase().includes(lowerQuery) ||
            inv.status.toLowerCase().includes(lowerQuery)
    ) : MOCK_INVOICES;

    // Paginate results
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filtered.slice(startIndex, startIndex + ITEMS_PER_PAGE);
}