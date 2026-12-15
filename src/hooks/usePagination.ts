import { useState, type ChangeEvent } from "react";
import { useDebouncedCallback } from "./useDebouncedCallback";

export function usePagination(pageSize: number) {
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pageInput, setPageInput] = useState("1");

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const jump = useDebouncedCallback((page: number) => setCurrentPage(page));

  const changePage = (page: number) => {
    jump.cancel();
    setCurrentPage(page);
    setPageInput(String(page));
  };

  const previousPage = () => {
    if (currentPage > 1) changePage(currentPage - 1);
  };

  const nextPage = () => {
    if (currentPage < totalPages) changePage(currentPage + 1);
  };

  const resetToFirstPage = () => changePage(1);

  const goToPage = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPageInput(value);
    jump.cancel();

    const parsed = Number(value);
    if (
      value.trim() === "" ||
      !Number.isInteger(parsed) ||
      parsed < 1 ||
      parsed > totalPages
    ) {
      return;
    }
    jump.run(parsed);
  };

  const resetPageInput = () => {
    const parsed = Number(pageInput);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > totalPages) {
      jump.cancel();
      setPageInput(String(currentPage));
    }
  };

  return {
    currentPage,
    total,
    setTotal,
    totalPages,
    pageInput,
    previousPage,
    nextPage,
    goToPage,
    resetPageInput,
    resetToFirstPage,
  };
}
