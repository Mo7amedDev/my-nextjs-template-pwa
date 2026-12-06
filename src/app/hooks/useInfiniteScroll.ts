'use client'

import { useState, useEffect, useRef, useCallback } from 'react';

type Fetcher<T> = (params: {
  page: number;
  limit: number;
}) => Promise<T[]>;

type UseInfiniteScrollOptions<T> = {
  fetcher: Fetcher<T>;
  limit?: number;
  deps?: any[];
  rootMargin?: string;
};

export function useInfiniteScroll<T>({
  fetcher,
  limit = 40,
  deps = [],
  rootMargin = '200px',
}: UseInfiniteScrollOptions<T>) {
  const [data, setData] = useState<T[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadingRef = useRef(false);

  const loadMore = useCallback(async () => {
    if (loadingRef.current || !hasMore) return;

    loadingRef.current = true;
    setLoading(true);

    try {
      const result = await fetcher({ page, limit });

      setData(prev => [...prev, ...result]);

      if (result.length < limit) {
        setHasMore(false);
      } else {
        setPage(prev => prev + 1);
      }
    } catch (err) {
      console.error('InfiniteScroll error:', err);
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, [fetcher, page, limit, hasMore]);

  const lastElementRef = useCallback(
    (node: HTMLElement | null) => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }

      if (!node || loading) return;

      observerRef.current = new IntersectionObserver(
        entries => {
          if (entries[0]?.isIntersecting) {
            loadMore();
          }
        },
        { rootMargin }
      );

      observerRef.current.observe(node);
    },
    [loadMore, loading, rootMargin]
  );

  // Reset when dependencies change
  useEffect(() => {
    setData([]);
    setPage(1);
    setHasMore(true);
    loadingRef.current = false;
  }, deps);

  // Initial load
  useEffect(() => {
    loadMore();
  }, []);

  useEffect(() => {
    return () => observerRef.current?.disconnect();
  }, []);

  return {
    data,
    loading,
    hasMore,
    lastElementRef,
    loadMore,
  };
}

// ================= 2. Usage with API Route ================
/* const { data, loading, hasMore, lastElementRef } =
  useInfiniteScroll<Product>({
    fetcher: async ({ page, limit }) => {
      const res = await fetch(
        `/api/products?page=${page}&limit=${limit}`
      );

      if (!res.ok) throw new Error('Failed to fetch products');

      return res.json();
    },
  }); */


// =============== 3. Usage with Server Action ===========
/* 
'use server'

export async function getProducts({
  page,
  limit,
}: {
  page: number;
  limit: number;
}) {
  return await prisma.product.findMany({
    skip: (page - 1) * limit,
    take: limit,
  });
}


Use it directly:

'use client'

import { getProducts } from '@/actions/products';

const { data, loading, hasMore, lastElementRef } =
  useInfiniteScroll<Product>({
    fetcher: getProducts,
  });
*/