import { useState, type ChangeEvent } from "react";
import { useDebouncedCallback } from "./useDebouncedCallback";

export function useOrderFilters(onFilterChange: () => void) {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState(""); 
  const [statusFilter, setStatusFilter] = useState("all");

  const commitSearch = (value: string) => {
    const trimmed = value.trim();
    if (trimmed === search) return;
    setSearch(trimmed);
    onFilterChange();
  };

  const debouncedCommit = useDebouncedCallback(commitSearch);

  const onSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchInput(e.target.value);
    debouncedCommit.run(e.target.value);
    
  };

  const submitSearch = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    debouncedCommit.cancel();
    commitSearch(searchInput);
  };

  const changeStatus = (e: ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(e.target.value);
    onFilterChange();
  };

  const hasFilters = search !== "" || statusFilter !== "all";

  return {
    searchInput,
    search,
    statusFilter,
    hasFilters,
    onSearchChange,
    submitSearch,
    changeStatus,
  };
}
