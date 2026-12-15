import { useState, useEffect, useRef } from "react";
import { fetchOrders } from "@/services/orders";
import type { Order } from "@/types/Order";

const PAGE_SIZE = 25;

export function useOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pageInput, setPageInput] = useState("1");

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let ignore = false;

    async function loadOrders() {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchOrders({ page: currentPage, size: PAGE_SIZE });
        if (ignore) {
          return;
        }
        setOrders(data.orders);
        setTotal(data.total);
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
  }, [currentPage]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const changePage = (newPage: number) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    setCurrentPage(newPage);
    setPageInput(String(newPage));
  };

  const previousPage = () => {
    if (currentPage > 1) {
      changePage(currentPage - 1);
    }
  };

  const nextPage = () => {
    if (currentPage < totalPages) {
      changePage(currentPage + 1);
    }
  };

  const goToPage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPageInput(value);

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    const parsed = Number(value);
    if (
      value.trim() === "" ||
      !Number.isInteger(parsed) ||
      parsed < 1 ||
      parsed > totalPages
    ) {
      return;
    }

    timerRef.current = setTimeout(() => {
      setCurrentPage(parsed);
    }, 400);
  };

  const resetPageInput = () => {
    const parsed = Number(pageInput);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > totalPages) {
      if (timerRef.current) clearTimeout(timerRef.current);
      setPageInput(String(currentPage));
    }
  };

  return {
    orders,
    loading,
    error,
    currentPage,
    total,
    totalPages,
    previousPage,
    nextPage,
    goToPage,
    pageInput,
    resetPageInput,
  };
}
