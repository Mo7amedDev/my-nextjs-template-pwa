export interface CardSummary {
    collected: number;
    pending: number;
    totalInvoices: number;
    totalCustomers: number;
}

export interface MonthlyRevenue {
    month: string;
    revenue: number;
}

export interface LatestInvoice {
    id: string;
    customer: string;
    email: string;
    amount: string;
}

export async function fetchCardData(): Promise<CardSummary> {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return {
        collected: 5,
        pending: 8,
        totalInvoices: 3,
        totalCustomers: 4,
    };
}

export async function fetchRevenue(): Promise<MonthlyRevenue[]> {
    await new Promise((resolve) => setTimeout(resolve, 2500));
    return [
        { month: 'Jul', revenue: 2200 },
        { month: 'Aug', revenue: 1800 },
        { month: 'Sep', revenue: 3200 },
        { month: 'Oct', revenue: 2700 },
        { month: 'Nov', revenue: 4100 },
        { month: 'Dec', revenue: 3800 },
    ];
}

export async function fetchLatestInvoices(): Promise<LatestInvoice[]> {
    await new Promise((resolve) => setTimeout(resolve, 1800));
    return [
        { id: 'INV-008', customer: 'Mia Davis', email: 'mia@example.com', amount: '$120.00' },
        { id: 'INV-007', customer: 'Lucas Miller', email: 'lucas@example.com', amount: '$300.00' },
        { id: 'INV-006', customer: 'Sophia Garcia', email: 'sophia@example.com', amount: '$200.00' },
        { id: 'INV-005', customer: 'Ava Jones', email: 'ava@example.com', amount: '$550.00' },
    ];
}