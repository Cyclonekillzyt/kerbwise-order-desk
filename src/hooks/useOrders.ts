import { useEffect, useState } from "react";
import { fetchOrders } from "@/services/orders";
import type { Order } from "@/types/Order";
import { usePagination } from "./usePagination";
import { useOrderFilters } from "./useOrderFilters";
import { useOrderSort } from "./useOrderSort";

const PAGE_SIZE = 25;

export function useOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const pagination = usePagination(PAGE_SIZE);
  const filters = useOrderFilters(pagination.resetToFirstPage);
  const sorting = useOrderSort(pagination.resetToFirstPage);

  const { currentPage, setTotal } = pagination;
  const { search, statusFilter } = filters;
  const { sortField, sortDir } = sorting;

  useEffect(() => {
    let ignore = false;

    async function loadOrders() {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchOrders({
          page: currentPage,
          size: PAGE_SIZE,
          q: search,
          status: statusFilter,
          sort: sortField ?? undefined,
          dir: sortField ? sortDir : undefined,
        });
        if (ignore) return;
        setOrders(data.orders);
        setTotal(data.total);
        console.log(data);
      } catch (error) {
        if (ignore) return;
        setError(
          error instanceof Error
            ? error.message
            : "Something went wrong while fetching orders.",
        );
      } finally {
        if (ignore) return;
        setLoading(false);
      }
    }

    loadOrders();
    return () => {
      ignore = true;
    };
  }, [currentPage, search, statusFilter, setTotal, sortField, sortDir]);

  const emptyMessage = filters.hasFilters
    ? "No orders match your search or filter."
    : "No orders found.";

  return {
    orders,
    loading,
    error,
    emptyMessage,
    ...pagination,
    ...filters,
    ...sorting,
  };
}
