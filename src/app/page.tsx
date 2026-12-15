import styles from "./page.module.css";

const sampleOrders = [
  {
    id: "ORD-1048",
    customer: "Amelia Clarke",
    source: "Website",
    date: "15 Dec 2026",
    total: "£84.50",
    payment: "Paid",
    status: "New",
  },
  {
    id: "ORD-1047",
    customer: "Oliver James",
    source: "WhatsApp",
    date: "15 Dec 2026",
    total: "£42.00",
    payment: "Paid",
    status: "New",
  },
  {
    id: "ORD-1046",
    customer: "Sophia Williams",
    source: "Till",
    date: "15 Dec 2026",
    total: "£126.75",
    payment: "Paid",
    status: "Fulfilled",
  },
  {
    id: "ORD-1045",
    customer: "Noah Thompson",
    source: "Website",
    date: "14 Dec 2026",
    total: "£31.20",
    payment: "Unpaid",
    status: "New",
  },
  {
    id: "ORD-1044",
    customer: "Isabella Brown",
    source: "WhatsApp",
    date: "14 Dec 2026",
    total: "£68.00",
    payment: "Paid",
    status: "Cancelled",
  },
];
export default function Home() {
  return (
    <div className={styles.dashboard}>
      <aside className={styles.sidebar}>
        <div className={styles["sidebar-brand"]}>
          <h2>Kerbwise</h2>
          <span>ORDER DESK</span>
        </div>
        <nav
          className={styles["sidebar-navigation"]}
          aria-label="Main navigation"
        >
          <a
            href="#orders"
            className={`${styles["nav-link"]} ${styles.active}`}
            aria-current="page"
          >
            <span>Orders</span>
          </a>
        </nav>

        <div className={styles["sidebar-footer"]}>
          <p>Kerbwise Order Management</p>
        </div>
      </aside>

      <main className={styles["main-content"]}>

        <section
          id="orders"
          className={styles["dashboard-content"]}
          aria-label="Orders dashboard"
        >
          <div className={styles["orders-heading"]}>
            <div>
              <h2>All orders</h2>
              <p>View and manage orders from all sales channels.</p>
            </div>

            <span className={styles["orders-count"]}>
              {sampleOrders.length} orders
            </span>
          </div>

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

          <div className={styles["orders-table-wrapper"]}>
            <table className={styles["orders-table"]}>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Source</th>
                  <th>Date</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Fulfilment</th>
                </tr>
              </thead>

              <tbody>
                {sampleOrders.map((order) => (
                  <tr key={order.id}>
                    <td className={styles["order-id"]}>{order.id}</td>
                    <td>{order.customer}</td>
                    <td>{order.source}</td>
                    <td>{order.date}</td>
                    <td>{order.total}</td>
                    <td>
                      <span
                        className={`${styles["status-badge"]} ${
                          styles[order.payment.toLowerCase()]
                        }`}
                      >
                        {order.payment}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`${styles["status-badge"]} ${
                          styles[order.status.toLowerCase()]
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
