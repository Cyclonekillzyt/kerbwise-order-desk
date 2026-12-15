"use client";

import styles from "./page.module.css";
import { useOrders } from "@/hooks/useOrders";
import Sidebar from "./components/Sidebar";
import OrdersHeading from "./components/OrdersHeading";
import OrdersToolbar from "./components/OrdersToolbar";
import OrdersTable from "./components/OrdersTable";
import Pagination from "./components/Pagination";

export default function Home() {
  const {
    orders,
    loading,
    error,
    total,
    totalPages,
    currentPage,
    previousPage,
    nextPage,
    goToPage,
    pageInput,
    resetPageInput,
  } = useOrders();

  return (
    <div className={styles.dashboard}>
      <Sidebar />

      <main className={styles["main-content"]}>
        <section
          id="orders"
          className={styles["dashboard-content"]}
          aria-label="Orders dashboard"
        >
          <OrdersHeading total={total} />
          <OrdersToolbar />
          <OrdersTable orders={orders} loading={loading} error={error} />
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            loading={loading}
            pageInput={pageInput}
            onPrevious={previousPage}
            onNext={nextPage}
            onPageInputChange={goToPage}
            onPageInputBlur={resetPageInput}
          />
        </section>
      </main>
    </div>
  );
}
