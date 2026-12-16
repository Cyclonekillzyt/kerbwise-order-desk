import { useEffect, useState, useRef } from "react";
import { fetchOrders } from "@/services/orders";
import type { Order } from "@/types/Order";
import { usePagination } from "./usePagination";
import { useOrderFilters } from "./useOrderFilters";
import { useOrderSort } from "./useOrderSort";

const PAGE_SIZE = 25;
const POLL_DELAY = 12000;

export function useOrders(onNewOrder: () => void) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const lastQuery = useRef("");
  const lastCount = useRef<number | null>(null);

  const pagination = usePagination(PAGE_SIZE);
  const filters = useOrderFilters(pagination.resetToFirstPage);
  const sorting = useOrderSort(pagination.resetToFirstPage);

  const { currentPage, setTotal } = pagination;
  const { search, statusFilter } = filters;
  const { sortField, sortDir } = sorting;

  useEffect(() => {
    let ignore = false;
    let timer: ReturnType<typeof setTimeout>;
    const query = JSON.stringify([
      currentPage,
      search,
      statusFilter,
      sortField,
      sortDir,
    ]);

    async function loadOrders(quiet: boolean) {
      try {
        if (!quiet) {
          setLoading(true);
          setError(null);
        }

        const data = await fetchOrders({
          page: currentPage,
          size: PAGE_SIZE,
          q: search,
          status: statusFilter,
          sort: sortField ?? undefined,
          dir: sortField ? sortDir : undefined,
        });
        if (ignore) return;
        setOrders((current) =>
          data.orders.map((order) => {
            const local = current.find((item) => item.id === order.id);
            return local && local.version > order.version ? local : order;
          }),
        );
        setTotal(data.total);
        setError(null);
        lastQuery.current = query;
        console.log(data);
      } catch (error) {
        if (ignore || quiet) return;
        setError(
          error instanceof Error
            ? error.message
            : "Something went wrong while fetching orders.",
        );
      } finally {
        if (!ignore) {
          setLoading(false);
          timer = setTimeout(() => loadOrders(true), POLL_DELAY);
        }
      }
    }

    loadOrders(lastQuery.current === query);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [
    currentPage,
    search,
    statusFilter,
    setTotal,
    sortField,
    sortDir,
    refreshKey,
  ]);

  useEffect(() => {
    let ignore = false;
    let timer: ReturnType<typeof setTimeout>;

    async function checkNewOrders() {
      try {
        const data = await fetchOrders({ page: 1, size: 1 });
        if (ignore) return;
        if (lastCount.current !== null && data.total > lastCount.current) {
          onNewOrder();
        }
        lastCount.current = data.total;
      } catch {}
      if (!ignore) {
        timer = setTimeout(checkNewOrders, POLL_DELAY);
      }
    }
    checkNewOrders();
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [onNewOrder]);

  const emptyMessage = filters.hasFilters
    ? "No orders match your search or filter."
    : "No orders found.";

  const updateOrder = (updated: Order) => {
    setOrders((list) =>
      list.map((item) =>
        item.id === updated.id ? { ...item, ...updated } : item,
      ),
    );
    setRefreshKey((key) => key + 1);
  };

  return {
    orders,
    loading,
    error,
    emptyMessage,
    updateOrder,
    ...pagination,
    ...filters,
    ...sorting,
  };
}
