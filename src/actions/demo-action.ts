'use server'


type Item = {
    id: number;
    name: string;
};

// 🔥 mock DB (200 items)
const MOCK_ITEMS: Item[] = Array.from({ length: 130 }).map((_, i) => ({
    id: i + 1,
    name: `Mock Item ${i + 1}`,
}));

export async function getDemoDataInifinteScrollAction({
    page,
    limit,
}: {
    page: number;
    limit: number;
}) {

    const start = (page - 1) * limit;
    const end = start + limit;

    const items = MOCK_ITEMS.slice(start, end);

    // simulate db delay
    await new Promise(res => setTimeout(res, 1500));

    return items

}
