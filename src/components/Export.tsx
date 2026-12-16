import { exportOrders } from "@/services/exportOrders";
import { useState } from "react";
import { useToasts } from "@/hooks/useToast";
import styles from "./Export.module.css"

export type StatusFilter = string;

export interface ExportProps {
  search: string;
  statusFilter: StatusFilter;
}

export const Export = ({search,statusFilter}: ExportProps) => {
  const [exporting, setExporting] = useState(false);
  const {  showToast } = useToasts();
  const handleExport = async () => {
    setExporting(true);
    try {
      await exportOrders(search, statusFilter);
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
