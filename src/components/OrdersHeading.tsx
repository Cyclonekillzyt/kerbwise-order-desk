import styles from "./OrdersHeading.module.css";

export default function OrdersHeading({ total }: { total: number }) {
  return (
    <div className={styles["orders-heading"]}>
      <div>
        <h2>All orders</h2>
        <p>View and manage orders from all sales channels.</p>
      </div>
      <span className={styles["orders-count"]}>{total} orders</span>
    </div>
  );
}
