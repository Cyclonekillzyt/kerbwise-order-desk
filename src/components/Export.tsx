import { exportOrders } from "@/services/exportOrders";
import { useState } from "react";
import styles from "./Export.module.css"
import { ToastType } from "@/types/Order";

export type StatusFilter = string;

export interface ExportProps {
  search: string;
  statusFilter: StatusFilter;
  showToast: (message: string, type?: ToastType) => void;
}

export const Export = ({search,statusFilter, showToast}: ExportProps) => {
  const [exporting, setExporting] = useState(false);
  const handleExport = async () => {
    setExporting(true);
    try {
      await exportOrders(search, statusFilter);
      showToast("Export Successful","success")
    } catch {
      showToast("Export failed. Please try again.", "error");
    } finally {
      setExporting(false);
    }
  };
  return (
    <button
      type="button"
      className={styles.export}
      onClick={handleExport}
      disabled={exporting}
    >
      {exporting ? "Exporting..." : "Export to Excel"}
    </button>
  );
};
