import styles from "./OrdersToolbar.module.css";

export default function OrdersToolbar() {
  return (
    <div className={styles["orders-toolbar"]}>
      <input
        type="search"
        placeholder="Search by order number or customer..."
        aria-label="Search orders"
      />

      <select aria-label="Filter orders by status" defaultValue="all">
        <option value="all">All statuses</option>
        <option value="new">New</option>
        <option value="paid">Paid</option>
        <option value="fulfilled">Fulfilled</option>
        <option value="cancelled">Cancelled</option>
      </select>
    </div>
  );
}
