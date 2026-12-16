import { useEffect, useRef } from "react";
import type { OrderModalProps } from "@/types/Order";
import { useOrderModal } from "@/hooks/useOrderModal";
import {
  formatCurrency,
  formatCustomerName,
  formatDate,
  formatAddress,
} from "@/utlis/orders";
import StatusBadge from "./StatusBadge";
import styles from "./OrderModal.module.css";

export default function OrderModal({
  orderId,
  onClose,
  onUpdated,
  showToast,
}: OrderModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { order, error, saving, allowFulfil, fulfil } = useOrderModal({
    orderId,
    onUpdated,
    showToast,
  });

  useEffect(() => {
    dialogRef.current?.showModal();
  }, [orderId]);

  return (
    <dialog
      ref={dialogRef}
      className={styles.modal}
      onClose={onClose}
      aria-labelledby="order-title"
    >
      <div className={styles.header}>
        <h2 id="order-title">
          {order ? `Order #${order.number}` : "Order details"}
        </h2>
        <button type="button" onClick={() => dialogRef.current?.close()}>
          Close
        </button>
      </div>

      {error ? (
        <p role="alert">{error}</p>
      ) : !order ? (
        <p>Loading order...</p>
      ) : (
        <>
          <p>ID: {order.id}</p>
          <p>Customer: {formatCustomerName(order.customerName)}</p>
          <p>Date: {formatDate(order.createdAt)}</p>
          <p>Channel: {order.channel}</p>
          <p>
            Status: <StatusBadge label={order.status} />
          </p>
          {formatAddress(order.address) && (
            <p>Address: {formatAddress(order.address)}</p>
          )}
          {order.notes && <p>Notes: {order.notes}</p>}

          <ul className={styles.lines}>
            {order.lines.map((line, index) => (
              <li key={index}>
                <span>
                  {line.qty} × {line.name}
                </span>
                <span>{formatCurrency(line.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <p className={styles.total}>Total: {formatCurrency(order.total)}</p>

          {allowFulfil && (
            <button
              type="button"
              className={styles.fulfil}
              onClick={fulfil}
              disabled={saving}
            >
              {saving ? "Saving..." : "Mark as fulfilled"}
            </button>
          )}
        </>
      )}
    </dialog>
  );
}
