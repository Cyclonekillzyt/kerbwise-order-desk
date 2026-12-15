"use client";

import styles from "./page.module.css";
import { useOrders } from "@/hooks/useOrders";
import Sidebar from "../components/Sidebar";
import OrdersHeading from "../components/OrdersHeading";
import OrdersToolbar from "../components/OrdersToolbar";
import OrdersTable from "../components/OrdersTable";
import Pagination from "../components/Pagination";

export default function Home() {
  const {
    orders,
    loading,
    error,
    emptyMessage,
    total,
    totalPages,
    currentPage,
    previousPage,
    nextPage,
    goToPage,
    pageInput,
    resetPageInput,
    searchInput,
    statusFilter,
    onSearchChange,
    submitSearch,
    changeStatus,
    sortField,
    sortDir,
    toggleSort,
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
          <OrdersToolbar
            searchInput={searchInput}
            statusFilter={statusFilter}
            onSearchChange={onSearchChange}
            onSearchSubmit={submitSearch}
            onStatusChange={changeStatus}
          />
          <OrdersTable
            orders={orders}
            loading={loading}
            error={error}
            emptyMessage={emptyMessage}
            sortField={sortField}
            sortDir={sortDir}
            onSort={toggleSort}
          />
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
