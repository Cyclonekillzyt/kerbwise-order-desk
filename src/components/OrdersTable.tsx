import type { Order, SortField, SortDirection } from "@/types/Order";
import {
  formatCustomerName,
  formatCurrency,
  formatDate,
  getPaymentStatus,
  getFulfilmentStatus,
} from "@/utlis/orders";
import StatusBadge from "./StatusBadge";
import styles from "./OrdersTable.module.css";

const COLUMN_COUNT = 8;

interface OrdersTableProps {
  orders: Order[];
  loading: boolean;
  error: string | null;
  emptyMessage: string;
  sortField: SortField | null;
  sortDir: SortDirection;
  onSort: (field: SortField) => void;
  onSelect: (id: string) => void;
}

interface SortableHeaderProps {
  label: string;
  field: SortField;
  sortField: SortField | null;
  sortDir: SortDirection;
  onSort: (field: SortField) => void;
}

function SortableHeader({
  label,
  field,
  sortField,
  sortDir,
  onSort,
}: SortableHeaderProps) {
  const active = sortField === field;
  const ariaSort = active
    ? sortDir === "asc"
      ? "ascending"
      : "descending"
    : "none";

  return (
    <th aria-sort={ariaSort}>
      <button
        type="button"
        className={styles["sort-button"]}
        onClick={() => onSort(field)}
      >
        {label}
        <span aria-hidden="true">
          {active ? (sortDir === "asc" ? "▲" : "▼") : "↕"}
        </span>
      </button>
    </th>
  );
}

function OrderRow({
  order,
  onSelect,
}: {
  order: Order;
  onSelect: (id: string) => void;
}) {
  function handleKeyDown(event: React.KeyboardEvent<HTMLTableRowElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(order.id);
    }
  }
  return (
    <tr
      className={styles["clickable-row"]}
      onClick={() => onSelect(order.id)}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="button"
    >
      <td className={styles["order-id"]}>{order.id}</td>
      <td>{order.number}</td>
      <td className={styles["customer-cell"]}>
        <div
          className={styles["customer-tooltip"]}
          data-tooltip={formatCustomerName(order.customerName)}
          tabIndex={0}
        >
          <span className={styles["customer-text"]}>
            {formatCustomerName(order.customerName)}
          </span>
        </div>
      </td>
      <td>{order.channel}</td>
      <td>{formatDate(order.createdAt)}</td>
      <td>{formatCurrency(order.total)}</td>
      <td>
        <StatusBadge label={getPaymentStatus(order)} />
      </td>
      <td>
        <StatusBadge label={getFulfilmentStatus(order)} />
      </td>
    </tr>
  );
}

export default function OrdersTable({
  orders,
  loading,
  error,
  emptyMessage,
  sortField,
  sortDir,
  onSort,
  onSelect,
}: OrdersTableProps) {
  return (
    <div className={styles["orders-table-wrapper"]}>
      <table className={styles["orders-table"]}>
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Order NO.</th>
            <th>Customer</th>
            <th>Source</th>
            <SortableHeader
              label="Date"
              field="createdAt"
              sortField={sortField}
              sortDir={sortDir}
              onSort={onSort}
            />
            <SortableHeader
              label="Total"
              field="total"
              sortField={sortField}
              sortDir={sortDir}
              onSort={onSort}
            />
            <th>Payment</th>
            <th>Fulfilment</th>
          </tr>
        </thead>

        <tbody>
          {loading ? (
            <tr>
              <td colSpan={COLUMN_COUNT}>Loading orders...</td>
            </tr>
          ) : error ? (
            <tr>
              <td colSpan={COLUMN_COUNT}>{error}</td>
            </tr>
          ) : orders.length === 0 ? (
            <tr>
              <td colSpan={COLUMN_COUNT}>{emptyMessage}</td>
            </tr>
          ) : (
            orders.map((order) => (
              <OrderRow key={order.id} onSelect={onSelect} order={order} />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
