import styles from "./OrdersToolbar.module.css";
import type { ChangeEvent } from "react";

interface OrdersToolbarProps {
  searchInput: string;
  statusFilter: string;
  onSearchChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onSearchSubmit: (e: React.SubmitEvent<HTMLFormElement>) => void;
  onStatusChange: (e: ChangeEvent<HTMLSelectElement>) => void;
}

export default function OrdersToolbar({
  searchInput,
  statusFilter,
  onSearchChange,
  onSearchSubmit,
  onStatusChange,
}: OrdersToolbarProps) {
  return (
    <form
      className={styles["orders-toolbar"]}
      role="search"
      onSubmit={onSearchSubmit}
    >
      <input
        type="search"
        placeholder="Search by order number or customer..."
        aria-label="Search orders"
        value={searchInput}
        onChange={onSearchChange}
      />

      <select
        aria-label="Filter orders by status"
        value={statusFilter}
        onChange={onStatusChange}
      >
        <option value="all">All statuses</option>
        <option value="new">New</option>
        <option value="paid">Paid</option>
        <option value="fulfilled">Fulfilled</option>
        <option value="cancelled">Cancelled</option>
      </select>
    </form>
  );
}
