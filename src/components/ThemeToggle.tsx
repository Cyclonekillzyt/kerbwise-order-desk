export default function ThemeToggle({ className }: { className?: string }) {
  const toggleTheme = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    localStorage.setItem("theme", next);
  };

  return (
    <button type="button" className={className} onClick={toggleTheme}>
      Toggle dark mode
    </button>
  );
}
