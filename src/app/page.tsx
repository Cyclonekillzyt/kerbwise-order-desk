"use client";

import {
  formatCurrency,
  formatDate,
  getPaymentStatus,
  getFulfilmentStatus,
  toClassName,
} from "@/utlis/orders";
import styles from "./page.module.css";
import { useOrders } from "@/hooks/useOrders";

export default function Home() {
  const {
    orders,
    loading,
    error,
    total,
    totalPages,
    previousPage,
    nextPage,
    currentPage,
    goToPage,
    pageInput,
    resetPageInput,
  } = useOrders();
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
            <span className={styles["orders-count"]}>{total} orders</span>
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
                    <td colSpan={8}>Loading orders...</td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan={8}>{error}</td>
                  </tr>
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan={8}>No orders found.</td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order.id}>
                      <td className={styles["order-id"]}>{order.id}</td>
                      <td>{order.number}</td>
                      <td>{order.customerName}</td>
                      <td>{order.channel}</td>
                      <td>{formatDate(order.createdAt)}</td>
                      <td>{formatCurrency(order.total)}</td>
                      <td>
                        <span
                          className={`${styles["status-badge"]} ${
                            styles[toClassName(getPaymentStatus(order))]
                          }`}
                        >
                          {getPaymentStatus(order)}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`${styles["status-badge"]} ${
                            styles[toClassName(getFulfilmentStatus(order))]
                          }`}
                        >
                          {getFulfilmentStatus(order)}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className={styles["pagination"]}>
            <button
              onClick={previousPage}
              disabled={currentPage === 1 || loading}
            >
              Previous
            </button>

            <span aria-live="polite">
              Page{" "}
              <input
                type="number"
                min={1}
                max={totalPages}
                value={pageInput}
                onChange={goToPage}
                onBlur={resetPageInput}
                aria-label="Page number"
              />{" "}
              of {totalPages}
            </span>

            <button
              onClick={nextPage}
              disabled={currentPage === totalPages || loading}
            >
              Next
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
