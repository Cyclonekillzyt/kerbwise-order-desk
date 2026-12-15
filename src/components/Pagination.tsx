import type { ChangeEvent } from "react";
import styles from "./Pagination.module.css";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  loading: boolean;
  pageInput: string;
  onPrevious: () => void;
  onNext: () => void;
  onPageInputChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onPageInputBlur: () => void;
}

export default function Pagination({
  currentPage,
  totalPages,
  loading,
  pageInput,
  onPrevious,
  onNext,
  onPageInputChange,
  onPageInputBlur,
}: PaginationProps) {
  return (
    <div className={styles.pagination}>
      <button onClick={onPrevious} disabled={currentPage === 1 || loading}>
        Previous
      </button>

      <span aria-live="polite">
        Page{" "}
        <input
          type="number"
          min={1}
          max={totalPages}
          value={pageInput}
          onChange={onPageInputChange}
          onBlur={onPageInputBlur}
          aria-label="Page number"
        />{" "}
        of {totalPages}
      </span>

      <button onClick={onNext} disabled={currentPage === totalPages || loading}>
        Next
      </button>
    </div>
  );
}
