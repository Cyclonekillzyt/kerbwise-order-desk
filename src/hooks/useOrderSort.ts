import { useState } from "react";
import type { SortDirection, SortField } from "@/types/Order";

export function useOrderSort(onSortChange: () => void) {
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>("desc");

  const toggleSort = (field: SortField) => {
    if (field === sortField) {
      setSortDir((dir) => (dir === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("desc");
    }

    onSortChange();
  };
  return { sortField, sortDir, toggleSort };
}
