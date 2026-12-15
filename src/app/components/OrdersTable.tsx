import type { Order } from "@/types/Order";
import {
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
}

function OrderRow({ order }: { order: Order }) {
  return (
    <tr>
      <td className={styles["order-id"]}>{order.id}</td>
      <td>{order.number}</td>
      <td>{order.customerName}</td>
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
            <th>Date</th>
            <th>Total</th>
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
              <td colSpan={COLUMN_COUNT}>No orders found.</td>
            </tr>
          ) : (
            orders.map((order) => <OrderRow key={order.id} order={order} />)
          )}
        </tbody>
      </table>
    </div>
  );
}
