import styles from "./Sidebar.module.css";
import ThemeToggle from "./ThemeToggle";

export default function Sidebar() {
  return (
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
        <ThemeToggle className={styles["nav-link"]} />
      </nav>

      <div className={styles["sidebar-footer"]}>
        <p>Kerbwise Order Management</p>
      </div>
    </aside>
  );
}
