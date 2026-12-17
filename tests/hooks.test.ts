import { act, renderHook } from "@testing-library/react";
import type { ChangeEvent, SubmitEvent } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useDebouncedCallback } from "@/hooks/useDebouncedCallback";
import { useOrderFilters } from "@/hooks/useOrderFilters";
import { useOrderSort } from "@/hooks/useOrderSort";
import { usePagination } from "@/hooks/usePagination";

const change = (value: string) => ({ target: { value } }) as ChangeEvent<HTMLInputElement & HTMLSelectElement>;
const submit = { preventDefault() {} } as SubmitEvent<HTMLFormElement>;

beforeEach(() => {
  vi.useFakeTimers();
});

describe("search and status", () => {
  it("debounces the search", () => {
    const { result } = renderHook(() => useOrderFilters(vi.fn()));
    act(() => result.current.onSearchChange(change("ben")));
    act(() => vi.advanceTimersByTime(399));
    expect(result.current.search).toBe("");
    act(() => vi.advanceTimersByTime(1));
    expect(result.current.search).toBe("ben");
  });

  it("submits straight away on Enter, only once", () => {
    const reset = vi.fn();
    const { result } = renderHook(() => useOrderFilters(reset));
    act(() => result.current.onSearchChange(change("2201")));
    act(() => result.current.submitSearch(submit));
    expect(result.current.search).toBe("2201");
    act(() => vi.advanceTimersByTime(1000));
    expect(reset).toHaveBeenCalledTimes(1);
  });

  it("resets the page when the status changes", () => {
    const reset = vi.fn();
    const { result } = renderHook(() => useOrderFilters(reset));
    act(() => result.current.changeStatus(change("paid")));
    expect(reset).toHaveBeenCalledTimes(1);
  });
});

describe("sorting", () => {
  it("starts descending, reverses, and resets for a new column", () => {
    const reset = vi.fn();
    const { result } = renderHook(() => useOrderSort(reset));
    act(() => result.current.toggleSort("total"));
    expect(result.current.sortDir).toBe("desc");
    act(() => result.current.toggleSort("total"));
    expect(result.current.sortDir).toBe("asc");
    act(() => result.current.toggleSort("createdAt"));
    expect(result.current.sortDir).toBe("desc");
    expect(reset).toHaveBeenCalledTimes(3);
  });
});

describe("pagination", () => {
  it("stays between page one and the last page", () => {
    const { result } = renderHook(() => usePagination(25));
    act(() => result.current.setTotal(50));
    act(() => result.current.previousPage());
    expect(result.current.currentPage).toBe(1);
    act(() => result.current.nextPage());
    act(() => result.current.nextPage());
    expect(result.current.currentPage).toBe(2);
  });
});

describe("useDebouncedCallback", () => {
  it("cancels on unmount", () => {
    const callback = vi.fn();
    const { result, unmount } = renderHook(() => useDebouncedCallback(callback));
    act(() => result.current.run());
    unmount();
    vi.advanceTimersByTime(1000);
    expect(callback).not.toHaveBeenCalled();
  });
});
