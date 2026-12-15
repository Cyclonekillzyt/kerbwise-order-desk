import { toClassName } from "@/utlis/orders";
import styles from "./StatusBadge.module.css";

export default function StatusBadge({ label }: { label: string }) {
  return (
    <span className={`${styles["status-badge"]} ${styles[toClassName(label)]}`}>
      {label}
    </span>
  );
}
