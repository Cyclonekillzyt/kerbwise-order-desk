"use client";

import styles from "./page.module.css";
import { useOrders } from "@/hooks/useOrders";
import Sidebar from "../components/Sidebar";
import OrdersHeading from "../components/OrdersHeading";
import OrdersToolbar from "../components/OrdersToolbar";
import OrdersTable from "../components/OrdersTable";
import Pagination from "../components/Pagination";
import { useCallback, useState } from "react";
import OrderModal from "../components/OrderModal";
import Toast from "../components/Toast";
import { useToasts } from "@/hooks/useToast";
import { Export } from "@/components/Export";

export default function Home() {
  const { toasts, showToast, dismissToast } = useToasts();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const onNewOrder = useCallback(
    () => showToast("New order received."),
    [showToast],
  );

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
    updateOrder,
    search,
  } = useOrders(onNewOrder);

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
          <Export search={search} statusFilter={statusFilter} showToast={showToast}/>
          <OrdersTable
            orders={orders}
            loading={loading}
            error={error}
            emptyMessage={emptyMessage}
            sortField={sortField}
            sortDir={sortDir}
            onSort={toggleSort}
            onSelect={setSelectedId}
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
      {selectedId && (
        <OrderModal
          orderId={selectedId}
          onClose={() => setSelectedId(null)}
          onUpdated={updateOrder}
          showToast={showToast}
        />
      )}
      <Toast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
